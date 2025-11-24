import { IDashboardRepository, UserStats } from '@shared/repositories/dashboard.repository.interface';

export class DashboardService {
  constructor(private dashboardRepository: IDashboardRepository) {}

  async getUserDashboard(userId: number): Promise<UserStats> {
    return this.dashboardRepository.getUserStats(userId);
  }
}