// frontend/src/types/index.ts - ACTUALIZAR
// User types
export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  message: string;
}

// Project types
export interface Project {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  createdAt: string;
  owner: User;
  collaborators: User[];
  tasks: Task[];
}

export interface CreateProjectData {
  name: string;
  description?: string;
}

// Task types
export type TaskStatus = 'pending' | 'in-progress' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: string;
  assigneeId: string | null;
  dueDate: string | null;
  createdAt: string;
  assignee?: User;
  project?: Project;
}

// CORREGIR: CreateTaskData debe incluir status
export interface CreateTaskData {
  title: string;
  description?: string;
  status?: TaskStatus; // ← AGREGAR ESTO
  priority?: TaskPriority;
  dueDate?: string;
  assigneeId?: string;
}

// NUEVO: UpdateTaskData para actualizaciones parciales
export interface UpdateTaskData extends Partial<CreateTaskData> {
  status?: TaskStatus;
  projectId?: string; // ← AGREGAR para cambiar de proyecto
}

// Dashboard types
export interface DashboardStats {
  user: User;
  overview: {
    totalProjects: number;
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
  };
  tasks: {
    byStatus: {
      pending: number;
      inProgress: number;
      completed: number;
    };
    byPriority: {
      low: number;
      medium: number;
      high: number;
    };
  };
  recent: {
    projects: Array<{
      id: string;
      name: string;
      taskCount: number;
      createdAt: string;
    }>;
    tasks: Array<{
      id: string;
      title: string;
      status: TaskStatus;
      priority: TaskPriority;
      projectName: string;
      dueDate: string | null;
      createdAt: string;
    }>;
  };
}

// Dashboard stats from API
export interface DashboardStatsResponse {
  stats: DashboardStats;
}

// Service responses
export interface ProjectsResponse {
  projects: Project[];
}

export interface ProjectResponse {
  project: Project;
}

export interface TasksResponse {
  tasks: Task[];
}

export interface TaskResponse {
  task: Task;
}