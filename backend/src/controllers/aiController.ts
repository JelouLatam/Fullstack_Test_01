import { Request, Response } from "express";
import {
  generateContent,
  updateAIContent,
  getAIContentHistory,
} from "../services/aiService";
import { errorHandler } from "../utils/errors";

/**
 * @swagger
 * /api/ai/generate-content:
 *   post:
 *     summary: Genera contenido usando IA
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               projectId:
 *                 type: string
 *                 format: uuid
 *               optionalText:
 *                 type: string
 *               contentType:
 *                 type: string
 *                 enum: [task, project]
 *     responses:
 *       200:
 *         description: Contenido generado exitosamente
 *       400:
 *         description: Error de validación
 *       401:
 *         description: No autorizado
 *       429:
 *         description: Demasiadas solicitudes
 *       500:
 *         description: Error interno del servidor
 */
export const generateAIContent = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { projectId, optionalText, contentType, taskTitle } = req.body;
    const userId = req.userId!;

    const result = await generateContent({
      userId,
      projectId,
      optionalText,
      contentType: contentType || "task",
      taskTitle,
    });

    res.status(200).json(result);
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

/**
 * @swagger
 * /api/ai/content/{id}:
 *   put:
 *     summary: Actualiza el uso de contenido de IA
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               used:
 *                 type: boolean
 *               feedback:
 *                 type: string
 *               projectId:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       200:
 *         description: Contenido actualizado exitosamente
 *       404:
 *         description: Contenido no encontrado
 */
export const updateAIContentUsage = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { used, feedback, projectId } = req.body;
    const userId = req.userId!;

    const updated = await updateAIContent(id, userId, { used, feedback, projectId });

    res.status(200).json({
      message: "Contenido de IA actualizado",
      aiContent: updated,
    });
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

/**
 * @swagger
 * /api/ai/history:
 *   get:
 *     summary: Obtiene el historial de contenido de IA del usuario
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: projectId
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Historial obtenido exitosamente
 */
export const getHistory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { projectId } = req.query;
    const userId = req.userId!;

    const history = await getAIContentHistory(
      userId,
      projectId as string | undefined
    );

    res.status(200).json({ history });
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

