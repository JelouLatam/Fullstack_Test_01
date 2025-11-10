import { api } from './api';
import { DashboardStats } from '../types';

export const dashboardService = {
  async getDashboardStats(): Promise<{ stats: DashboardStats }> {
    const response = await api.get<{ stats: DashboardStats }>('/dashboard');
    return response.data;
  },
};