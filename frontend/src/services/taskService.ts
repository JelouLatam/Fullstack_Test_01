// frontend/src/services/taskService.ts - ACTUALIZAR
import { api } from './api';
import { Task, CreateTaskData, UpdateTaskData } from '../types';

export const taskService = {
  async createTask(projectId: string, data: CreateTaskData): Promise<{ task: Task; message: string }> {
    const response = await api.post<{ task: Task; message: string }>(
      `/projects/${projectId}/tasks`,
      data
    );
    return response.data;
  },

  async getTasks(filters?: {
    status?: string;
    priority?: string;
    assigneeId?: string;
    projectId?: string;
  }): Promise<{ tasks: Task[] }> {
    const response = await api.get<{ tasks: Task[] }>('/tasks', { params: filters });
    return response.data;
  },

  async getTaskById(id: string): Promise<{ task: Task }> {
    const response = await api.get<{ task: Task }>(`/tasks/${id}`);
    return response.data;
  },

  // CORREGIR: Usar UpdateTaskData en lugar de Partial<CreateTaskData>
  async updateTask(id: string, data: UpdateTaskData): Promise<{ task: Task; message: string }> {
    const response = await api.put<{ task: Task; message: string }>(`/tasks/${id}`, data);
    return response.data;
  },

  async deleteTask(id: string): Promise<{ message: string }> {
    const response = await api.delete<{ message: string }>(`/tasks/${id}`);
    return response.data;
  },

  async getTaskStats(): Promise<{ stats: any }> {
    const response = await api.get<{ stats: any }>('/tasks/stats');
    return response.data;
  },
};