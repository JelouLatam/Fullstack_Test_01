export interface UserStats {
  totalProjects: number;
  ownedProjects: number;
  collaboratingProjects: number;
  totalTasks: number;
  tasksByStatus: {
    pending: number;
    inProgress: number;
    done: number;
  };
  tasksAssignedToUser: number;
  recentActivity: {
    recentProjects: Array<{ id: number; name: string; createdAt: Date }>;
    recentTasks: Array<{ id: number; title: string; status: string; createdAt: Date }>;
  };
}

export interface IDashboardRepository {
  getUserStats(userId: number): Promise<UserStats>;
}