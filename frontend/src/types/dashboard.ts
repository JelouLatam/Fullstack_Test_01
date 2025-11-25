export interface UserStats {
  totalProjects: number
  ownedProjects: number
  collaboratingProjects: number
  totalTasks: number
  tasksByStatus: {
    pending: number
    inProgress: number
    done: number
  }
  tasksByPriority: {
    low: number
    medium: number
    high: number
  }
  tasksAssignedToUser: number
  recentActivity: {
    recentProjects: Array<{
      id: number
      name: string
      createdAt: string
    }>
    recentTasks: Array<{
      id: number
      title: string
      status: string
      createdAt: string
    }>
  }
}

export interface DashboardResponse {
  status: string
  data: UserStats
}