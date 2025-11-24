import api from "./api";
import type { DashboardStats } from "../types";

/**
 * Obtiene las estadísticas del dashboard
 */
export const getDashboardStats = async (): Promise<DashboardStats> => {
  const response = await api.get<DashboardStats>("/api/dashboard/stats");
  return response.data;
};

