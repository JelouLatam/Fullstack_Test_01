import api from "./api";

export interface GenerateContentRequest {
  projectId?: string;
  optionalText?: string;
  contentType?: "task" | "project";
  taskTitle?: string;
}

export interface GenerateContentResponse {
  content: string;
  aiContentId: string;
}

export interface AIContent {
  id: string;
  content?: string;
  used: boolean;
  feedback?: string;
  createdAt: string;
  projectId?: string;
}

/**
 * Genera contenido usando IA
 */
export const generateContent = async (
  data: GenerateContentRequest
): Promise<GenerateContentResponse> => {
  const response = await api.post<GenerateContentResponse>(
    "/api/ai/generate-content",
    data
  );
  return response.data;
};

/**
 * Actualiza el uso de contenido de IA
 */
export const updateAIContent = async (
  id: string,
  data: { used?: boolean; feedback?: string; projectId?: string }
): Promise<{ message: string; aiContent: AIContent }> => {
  const response = await api.put<{ message: string; aiContent: AIContent }>(
    `/api/ai/content/${id}`,
    data
  );
  return response.data;
};

/**
 * Obtiene el historial de contenido de IA del usuario
 */
export const getAIContentHistory = async (
  projectId?: string
): Promise<{ history: AIContent[] }> => {
  const params = projectId ? { projectId } : {};
  const response = await api.get<{ history: AIContent[] }>("/api/ai/history", {
    params,
  });
  return response.data;
};
