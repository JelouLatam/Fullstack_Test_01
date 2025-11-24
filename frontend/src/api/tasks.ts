import api from "./axios";

export const TaskAPI = {
  create: (data: any) => api.post("/tasks", data),

  getByProject: (projectId: string, params?: any) =>
    api.get(`/tasks/project/${projectId}`, { params }),

  getById: (taskId: string) => api.get(`/tasks/${taskId}`),

  update: (taskId: string, data: any) => api.put(`/tasks/${taskId}`, data),

  delete: (taskId: string) => api.delete(`/tasks/${taskId}`),

  getAll(filters: any) {
    return api.get("/tasks", { params: filters });
  },

  assign(id: string, userId: string) {
    return api.put(`/tasks/${id}`, { assignedTo: userId });
  },
};
