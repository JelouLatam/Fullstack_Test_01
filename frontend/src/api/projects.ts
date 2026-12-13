import type { Dashboard, Pagination, Project, Stats, Task, TaskFilters } from "../types";
import { api } from "./client";

export interface TaskInput {
  title: string;
  description?: string | null;
  status?: string;
  priority?: string;
  assigneeId?: number | null;
  dueDate?: string | null;
}

export const projectsApi = {
  list: (params: { search?: string; page?: number; limit?: number } = {}, signal?: AbortSignal) =>
    api
      .get<{ data: Project[]; pagination: Pagination }>("/projects", { params: { ...params, search: params.search || undefined }, signal })
      .then((r) => r.data),
  get: (id: number) => api.get<Project>(`/projects/${id}`).then((r) => r.data),
  create: (data: { name: string; description?: string | null }) => api.post<Project>("/projects", data).then((r) => r.data),
  update: (id: number, data: { name?: string; description?: string | null }) =>
    api.patch<Project>(`/projects/${id}`, data).then((r) => r.data),
  remove: (id: number) => api.delete(`/projects/${id}`),
  addMember: (id: number, email: string) => api.post<Project>(`/projects/${id}/members`, { email }).then((r) => r.data),
  removeMember: (id: number, userId: number) => api.delete(`/projects/${id}/members/${userId}`),
  stats: (id: number) => api.get<Stats>(`/projects/${id}/stats`).then((r) => r.data),
  dashboard: () => api.get<Dashboard>("/projects/dashboard").then((r) => r.data),
};

export const tasksApi = {
  list: (projectId: number, f: TaskFilters, signal?: AbortSignal) =>
    api
      .get<{ data: Task[]; pagination: Pagination }>(`/projects/${projectId}/tasks`, {
        signal,
        params: {
          status: f.status || undefined,
          priority: f.priority || undefined,
          assigneeId: f.assigneeId || undefined,
          search: f.search || undefined,
          sortBy: f.sortBy,
          order: f.order,
          page: f.page,
          limit: f.limit ?? 8,
        },
      })
      .then((r) => r.data),
  create: (projectId: number, data: TaskInput) => api.post<Task>(`/projects/${projectId}/tasks`, data).then((r) => r.data),
  update: (projectId: number, taskId: number, data: Partial<TaskInput>) =>
    api.patch<Task>(`/projects/${projectId}/tasks/${taskId}`, data).then((r) => r.data),
  remove: (projectId: number, taskId: number) => api.delete(`/projects/${projectId}/tasks/${taskId}`),
};
