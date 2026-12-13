export type TaskStatus = "pendiente" | "en_progreso" | "completada";
export type TaskPriority = "baja" | "media" | "alta";

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Project {
  id: number;
  name: string;
  description: string | null;
  ownerId: number;
  isOwner: boolean;
  taskCount: number;
  createdAt: string;
  members: User[];
}

export interface Task {
  id: number;
  projectId: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  assignee: User | null;
  createdBy: User;
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Stats {
  total: number;
  byStatus: Record<TaskStatus, number>;
  byPriority: Record<TaskPriority, number>;
  overdue: number;
  unassigned: number;
  completionRate: number;
}

export interface Dashboard {
  projects: { total: number; owned: number };
  tasks: Stats;
  assignedToMe: Stats;
}

export interface TaskFilters {
  status?: TaskStatus | "";
  priority?: TaskPriority | "";
  assigneeId?: string;
  search?: string;
  sortBy: "created_at" | "due_date" | "priority" | "status" | "title";
  order: "asc" | "desc";
  page: number;
  limit?: number;
}

export const STATUS_LABEL: Record<TaskStatus, string> = {
  pendiente: "Pendiente",
  en_progreso: "En progreso",
  completada: "Completada",
};
export const PRIORITY_LABEL: Record<TaskPriority, string> = { baja: "Baja", media: "Media", alta: "Alta" };
