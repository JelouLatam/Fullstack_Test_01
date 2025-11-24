import api from "./api";
import type { Project, PaginatedResponse, ProjectCollaborator } from "../types";

export interface CreateProjectData {
  name: string;
  description?: string;
}

export interface UpdateProjectData {
  name?: string;
  description?: string;
}

export interface ProjectFilters {
  search?: string;
  role?: "owner" | "collaborator";
  minCollaborators?: number;
  dateFrom?: string; // ISO date string (YYYY-MM-DD)
  dateTo?: string; // ISO date string (YYYY-MM-DD)
}

export interface ProjectSortOptions {
  field?: "name" | "createdAt" | "updatedAt" | "collaborators";
  order?: "ASC" | "DESC";
}

export interface GetProjectsParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: "owner" | "collaborator";
  minCollaborators?: number;
  dateFrom?: string;
  dateTo?: string;
  sortField?: "name" | "createdAt" | "updatedAt" | "collaborators";
  sortOrder?: "ASC" | "DESC";
}

/**
 * Obtiene la lista de proyectos del usuario
 */
export const getProjects = async (
  params?: GetProjectsParams
): Promise<PaginatedResponse<Project>> => {
  const response = await api.get<PaginatedResponse<Project>>("/api/projects", {
    params,
  });
  return response.data;
};

/**
 * Obtiene un proyecto por ID
 */
export const getProject = async (id: string): Promise<{ project: Project }> => {
  const response = await api.get<{ project: Project }>(`/api/projects/${id}`);
  return response.data;
};

/**
 * Crea un nuevo proyecto
 */
export const createProject = async (
  data: CreateProjectData
): Promise<{ message: string; project: Project }> => {
  const response = await api.post<{ message: string; project: Project }>(
    "/api/projects",
    data
  );
  return response.data;
};

/**
 * Actualiza un proyecto
 */
export const updateProject = async (
  id: string,
  data: UpdateProjectData
): Promise<{ message: string; project: Project }> => {
  const response = await api.put<{ message: string; project: Project }>(
    `/api/projects/${id}`,
    data
  );
  return response.data;
};

/**
 * Elimina un proyecto
 */
export const deleteProject = async (id: string): Promise<{ message: string }> => {
  const response = await api.delete<{ message: string }>(`/api/projects/${id}`);
  return response.data;
};

/**
 * Agrega un colaborador al proyecto
 */
export const addCollaborator = async (
  projectId: string,
  email: string
): Promise<{ message: string; collaborator: ProjectCollaborator }> => {
  const response = await api.post<{ message: string; collaborator: ProjectCollaborator }>(
    `/api/projects/${projectId}/collaborators`,
    { email }
  );
  return response.data;
};

/**
 * Remueve un colaborador del proyecto
 */
export const removeCollaborator = async (
  projectId: string,
  userId: string
): Promise<{ message: string }> => {
  const response = await api.delete<{ message: string }>(
    `/api/projects/${projectId}/collaborators/${userId}`
  );
  return response.data;
};

