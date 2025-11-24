import Groq from "groq-sdk";
import { AppDataSource } from "../config/database";
import { AIContent } from "../models/AIContent";
import { User } from "../models/User";
import { Project } from "../models/Project";
import { getEnvWithDefault, getEnvNumberWithDefault } from "../utils/env";
import { Errors } from "../utils/errors";
import { AI_CONFIG } from "../config/constants";
import { logger } from "../utils/logger";

const groqApiKey = getEnvWithDefault("GROQ_API_KEY", "");
const groq = groqApiKey
  ? new Groq({
      apiKey: groqApiKey,
    })
  : null;

export interface GenerateContentRequest {
  userId: string;
  projectId?: string;
  optionalText?: string;
  contentType?: "task" | "project";
  taskTitle?: string;
}

export interface GenerateContentResponse {
  content: string;
  aiContentId: string;
}

export const generateContent = async (
  data: GenerateContentRequest
): Promise<GenerateContentResponse> => {
  const {
    userId,
    projectId,
    optionalText,
    contentType = "task",
    taskTitle,
  } = data;

  const userRepository = AppDataSource.getRepository(User);
  const user = await userRepository.findOne({
    where: { id: userId },
  });

  if (!user) {
    throw Errors.NOT_FOUND("Usuario");
  }

  // TODO: Implementar seguimiento de uso diario en lugar del conteo total
  // Actualmente se rastrea el uso total, debería rastrearse por día
  // Podria crear una tabla de uso diario o usar un campo lastUsageDate en User
  const maxUsage = getEnvNumberWithDefault(
    "AI_MAX_USAGE_PER_DAY",
    AI_CONFIG.MAX_USAGE_PER_DAY
  );
  if (user.aiUsageCount >= maxUsage) {
    throw Errors.BAD_REQUEST("Has alcanzado el límite diario de uso de IA");
  }

  let project: Project | null = null;
  if (projectId) {
    const projectRepository = AppDataSource.getRepository(Project);
    project = await projectRepository.findOne({
      where: { id: projectId },
      relations: ["creator"],
    });
  }

  // Build prompt based on content type
  let systemMessage = "";
  let userPrompt = "";

  if (contentType === "task") {
    if (!taskTitle || !taskTitle.trim()) {
      throw Errors.BAD_REQUEST(
        "El título de la tarea es requerido para generar la descripción"
      );
    }

    systemMessage = `Eres un asistente profesional especializado en gestión de proyectos y tareas. Tu objetivo es generar descripciones completas para tareas siguiendo un formato específico basado en el título proporcionado.

El formato de la descripción debe incluir:
1. Una descripción tipo User Story en formato: "Como [rol/usuario] quiero [objetivo] para [beneficio]"
2. Una sección "Criterios de aceptación:" con una lista de criterios numerados o con viñetas
3. Una sección "Subtareas:" con al menos 3 subtareas numeradas (1., 2., 3., etc.)

IMPORTANTE: 
- NO uses formato markdown (sin asteriscos **, sin negritas, sin código)
- Usa solo texto plano
- Usa saltos de línea para separar secciones
- La descripción debe ser clara, específica y accionable
- No excedas ${AI_CONFIG.MAX_LENGTH_TASK} caracteres en total
- Responde solo con el texto de la descripción completa, sin explicaciones adicionales`;

    userPrompt = `Genera una descripción completa para la siguiente tarea:

Título: "${taskTitle}"`;

    if (project) {
      userPrompt += `\n\nProyecto: "${project.name}"`;
      if (project.description) {
        userPrompt += `\nContexto del proyecto: ${project.description}`;
      }
    }

    if (optionalText) {
      userPrompt += `\n\nInformación adicional: ${optionalText}`;
    }
  } else {
    systemMessage = `Eres un asistente profesional especializado en gestión de proyectos. Tu objetivo es generar descripciones claras y profesionales para proyectos. Las descripciones deben ser comprensivas y no exceder ${AI_CONFIG.MAX_LENGTH_PROJECT} caracteres. Responde solo con el texto de la descripción, sin explicaciones adicionales.`;
    userPrompt =
      "Genera una descripción para un nuevo proyecto de gestión de tareas.";
    if (optionalText) {
      userPrompt += ` Información adicional: ${optionalText}`;
    }
  }

  if (!groq) {
    throw Errors.INTERNAL_SERVER_ERROR(
      "Servicio de IA no configurado. Por favor, configure GROQ_API_KEY en las variables de entorno."
    );
  }

  try {
    const response = await groq.chat.completions.create({
      model: AI_CONFIG.MODEL,
      messages: [
        {
          role: "system",
          content: systemMessage,
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
      max_tokens:
        contentType === "task"
          ? AI_CONFIG.MAX_TOKENS_TASK
          : AI_CONFIG.MAX_TOKENS_PROJECT,
      temperature: AI_CONFIG.TEMPERATURE,
    });

    if (!response || !response.choices || response.choices.length === 0) {
      throw new Error("No se pudo generar contenido");
    }

    let generatedText = response.choices[0].message?.content?.trim() || "";

    if (!generatedText) {
      throw new Error("Respuesta vacía del modelo de IA");
    }

    const maxLength =
      contentType === "task"
        ? AI_CONFIG.MAX_LENGTH_TASK
        : AI_CONFIG.MAX_LENGTH_PROJECT;
    if (generatedText.length > maxLength) {
      generatedText = generatedText.substring(0, maxLength);
    }

    const aiContentRepository = AppDataSource.getRepository(AIContent);
    const aiContent = aiContentRepository.create({
      content: generatedText,
      used: false,
      userId,
      projectId: projectId || undefined,
    });

    const savedAIContent = await aiContentRepository.save(aiContent);

    user.aiUsageCount = (user.aiUsageCount || 0) + 1;
    await userRepository.save(user);

    return {
      content: generatedText,
      aiContentId: savedAIContent.id,
    };
  } catch (error) {
    if (error instanceof Error) {
      logger.error(
        { err: error, userId, projectId: projectId || undefined },
        "Error generating AI content"
      );

      if (
        error.message.includes("rate limit") ||
        error.message.includes("429")
      ) {
        throw Errors.TOO_MANY_REQUESTS(
          "Demasiadas solicitudes a la API de IA. Intenta más tarde."
        );
      }
      if (error.message.includes("api key") || error.message.includes("401")) {
        throw Errors.BAD_REQUEST(
          "Error de autenticación con el servicio de IA"
        );
      }
    }

    throw Errors.INTERNAL_SERVER_ERROR("Error al generar contenido con IA");
  }
};

export const updateAIContent = async (
  aiContentId: string,
  userId: string,
  data: { used?: boolean; feedback?: string; projectId?: string }
): Promise<AIContent> => {
  const aiContentRepository = AppDataSource.getRepository(AIContent);
  const aiContent = await aiContentRepository.findOne({
    where: { id: aiContentId, userId },
  });

  if (!aiContent) {
    throw Errors.NOT_FOUND("Contenido de IA");
  }

  if (data.used !== undefined) {
    aiContent.used = data.used;
  }
  if (data.feedback !== undefined) {
    aiContent.feedback = data.feedback;
  }
  if (data.projectId !== undefined) {
    aiContent.projectId = data.projectId;
  }

  return await aiContentRepository.save(aiContent);
};

export const getAIContentHistory = async (
  userId: string,
  projectId?: string
): Promise<AIContent[]> => {
  const aiContentRepository = AppDataSource.getRepository(AIContent);
  const queryBuilder = aiContentRepository
    .createQueryBuilder("aiContent")
    .where("aiContent.userId = :userId", { userId })
    .orderBy("aiContent.createdAt", "DESC")
    .limit(AI_CONFIG.HISTORY_LIMIT);

  if (projectId) {
    queryBuilder.andWhere("aiContent.projectId = :projectId", { projectId });
  }

  return await queryBuilder.getMany();
};
