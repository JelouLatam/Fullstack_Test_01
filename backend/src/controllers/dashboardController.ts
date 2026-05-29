import { Request, Response } from "express";
import { getDashboardStats } from "../services/dashboardService";
import { errorHandler } from "../utils/errors";

/**
 * @swagger
 * /api/dashboard/stats:
 *   get:
 *     summary: Obtiene estadísticas del dashboard del usuario
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estadísticas del dashboard
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalProjects:
 *                   type: integer
 *                 totalTasks:
 *                   type: integer
 *                 tasksByStatus:
 *                   type: object
 *                   properties:
 *                     pendiente:
 *                       type: integer
 *                     en_progreso:
 *                       type: integer
 *                     completada:
 *                       type: integer
 *                 tasksByPriority:
 *                   type: object
 *                   properties:
 *                     baja:
 *                       type: integer
 *                     media:
 *                       type: integer
 *                     alta:
 *                       type: integer
 *                 recentProjects:
 *                   type: array
 *                 upcomingTasks:
 *                   type: array
 */
export const getStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const stats = await getDashboardStats(req.userId!, req.userRole!);

    res.status(200).json(stats);
  } catch (error) {
    errorHandler(error as Error, res);
  }
};
