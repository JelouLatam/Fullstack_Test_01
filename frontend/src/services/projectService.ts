// frontend/src/services/projectService.ts - VERSIÓN ACTUALIZADA
import { api } from './api';
import { Project, CreateProjectData } from '../types';

export const projectService = {
  async createProject(data: CreateProjectData): Promise<{ project: Project; message: string }> {
    const response = await api.post<{ project: Project; message: string }>('/projects', data);
    return response.data;
  },

  async getProjects(): Promise<{ projects: Project[] }> {
    const response = await api.get<{ projects: Project[] }>('/projects');
    return response.data;
  },

  async getProjectById(id: string): Promise<{ project: Project }> {
    const response = await api.get<{ project: Project }>(`/projects/${id}`);
    return response.data;
  },

  async updateProject(id: string, data: Partial<CreateProjectData>): Promise<{ project: Project; message: string }> {
    const response = await api.put<{ project: Project; message: string }>(`/projects/${id}`, data);
    return response.data;
  },

  async deleteProject(id: string): Promise<{ message: string }> {
    const response = await api.delete<{ message: string }>(`/projects/${id}`);
    return response.data;
  },

  async addCollaborator(projectId: string, email: string): Promise<{ project: Project; message: string }> {
    const response = await api.post<{ project: Project; message: string }>(
      `/projects/${projectId}/collaborators`,
      { email }
    );
    return response.data;
  },

  // NUEVO MÉTODO: Remover colaborador
  async removeCollaborator(projectId: string, collaboratorId: string): Promise<{ project: Project; message: string }> {
    const response = await api.delete<{ project: Project; message: string }>(
      `/projects/${projectId}/collaborators/${collaboratorId}`
    );
    return response.data;
  },
};