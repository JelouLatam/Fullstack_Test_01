// User types
export interface User {
  id: string;
  email: string;
  name: string;
  role?: "SUPERADMIN" | "ADMIN" | "USER";
  aiUsageCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// Project types
export interface Project {
  id: string;
  name: string;
  description?: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  collaborators?: ProjectCollaborator[];
}

export interface ProjectCollaborator {
  userId: string;
  projectId: string;
  role: "owner" | "collaborator";
  user?: User;
  joinedAt: string;
}

export interface ProjectWithRelations extends Project {
  creator?: User;
  collaborators?: ProjectCollaborator[];
  tasks?: Task[];
}

// Task types
export type TaskStatus = "pendiente" | "en_progreso" | "completada";
export type TaskPriority = "baja" | "media" | "alta";

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: string;
  assignedToId?: string;
  createdById: string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  project?: Project;
  assignedTo?: User;
}

// Dashboard types
export interface DashboardStats {
  totalProjects: number;
  totalTasks: number;
  tasksByStatus: {
    pendiente: number;
    en_progreso: number;
    completada: number;
  };
  tasksByPriority: {
    baja: number;
    media: number;
    alta: number;
  };
  recentProjects: Array<{
    id: string;
    name: string;
    description?: string;
    updatedAt: string;
  }>;
  upcomingTasks: Array<{
    id: string;
    title: string;
    dueDate: string;
    project: {
      id: string;
      name: string;
    };
  }>;
}

// API Response types
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}

