import { Request, Response } from 'express';
import { DashboardService } from '../services/dashboard.service';

export class DashboardController {
  // Obtener estadísticas del dashboard
  static async getDashboard(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;
      const stats = await DashboardService.getDashboardStats(userId);
      res.status(200).json({ stats });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      res.status(500).json({ error: errorMessage });
    }
  }
}
