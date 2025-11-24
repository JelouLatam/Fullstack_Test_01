import api from "./api";
import type { Task, PaginatedResponse } from "../types";

export interface CreateTaskData {
  title: string;
  description?: string;
  projectId: string;
  status?: "pendiente" | "en_progreso" | "completada";
  priority?: "baja" | "media" | "alta";
  assignedToId?: string;
  dueDate?: string;
}

export interface UpdateTaskData {
  title?: string;
  description?: string;
  status?: "pendiente" | "en_progreso" | "completada";
  priority?: "baja" | "media" | "alta";
  assignedToId?: string;
  dueDate?: string;
}

export interface GetTasksParams {
  page?: number;
  limit?: number;
  projectId?: string;
  status?: string[];
  priority?: string[];
  assignedToId?: string;
  search?: string;
  sortField?: "createdAt" | "updatedAt" | "dueDate" | "priority" | "status";
  sortOrder?: "ASC" | "DESC";
}

/**
 * Obtiene la lista de tareas del usuario
 */
export const getTasks = async (
  params?: GetTasksParams
): Promise<PaginatedResponse<Task>> => {
  const response = await api.get<PaginatedResponse<Task>>("/api/tasks", {
    params,
  });
  return response.data;
};

/**
 * Obtiene una tarea por ID
 */
export const getTask = async (id: string): Promise<{ task: Task }> => {
  const response = await api.get<{ task: Task }>(`/api/tasks/${id}`);
  return response.data;
};

/**
 * Crea una nueva tarea
 */
export const createTask = async (
  data: CreateTaskData
): Promise<{ message: string; task: Task }> => {
  const response = await api.post<{ message: string; task: Task }>("/api/tasks", data);
  return response.data;
};

/**
 * Actualiza una tarea
 */
export const updateTask = async (
  id: string,
  data: UpdateTaskData
): Promise<{ message: string; task: Task }> => {
  const response = await api.put<{ message: string; task: Task }>(`/api/tasks/${id}`, data);
  return response.data;
};

/**
 * Cambia el estado de una tarea
 */
export const updateTaskStatus = async (
  id: string,
  status: "pendiente" | "en_progreso" | "completada"
): Promise<{ message: string; task: Task }> => {
  const response = await api.patch<{ message: string; task: Task }>(
    `/api/tasks/${id}/status`,
    { status }
  );
  return response.data;
};

/**
 * Duplica una tarea
 */
export const duplicateTask = async (id: string): Promise<{ message: string; task: Task }> => {
  const response = await api.post<{ message: string; task: Task }>(`/api/tasks/${id}/duplicate`);
  return response.data;
};

/**
 * Elimina una tarea
 */
export const deleteTask = async (id: string): Promise<{ message: string }> => {
  const response = await api.delete<{ message: string }>(`/api/tasks/${id}`);
  return response.data;
};

