import { Request, Response } from 'express';
import { DashboardService } from '@features/dashboard/services/dashboard.service';

export class GetDashboardController {
  constructor(private dashboardService: DashboardService) { }

  async handle(req: Request, res: Response): Promise<void> {
    const stats = await this.dashboardService.getUserDashboard(req.user!.id);

    res.json({
      status: 'success',
      data: stats,
    });
  }
}