import api from "./axios";

export const ProjectAPI = {
  getAll: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get("/projects", { params }),

  getById: (id: string) => api.get(`/projects/${id}`),

  create: (data: { name: string; description?: string }) =>
    api.post("/projects", data),

  update: (id: string, data: unknown) => api.put(`/projects/${id}`, data),

  delete: (id: string) => api.delete(`/projects/${id}`),

  addCollaborator: (id: string, email: string) =>
    api.post(`/projects/${id}/collaborators`, { email }),

  removeCollaborator: (id: string, collaboratorId: string) =>
    api.delete(`/projects/${id}/collaborators/${collaboratorId}`),

  getStats: (id: string) => api.get(`/projects/${id}/stats`),
};
