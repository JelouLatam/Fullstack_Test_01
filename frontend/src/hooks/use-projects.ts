/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import type {
  ProjectsResponse,
  ProjectResponse,
  CollaboratorsResponse,
  CreateProjectRequest,
  UpdateProjectRequest,
} from '@/types/project'
import { toast } from 'sonner'

export function useProjects(page = 1, limit = 10) {
  return useQuery({
    queryKey: ['projects', page, limit],
    queryFn: async () => {
      const response = await apiClient.get<ProjectsResponse>('/projects', {
        params: { page, limit },
      })
      return response.data.data
    },
  })
}

export function useProject(id: number) {
  return useQuery({
    queryKey: ['project', id],
    queryFn: async () => {
      const response = await apiClient.get<ProjectResponse>(`/projects/${id}`)
      return response.data.data.project
    },
    enabled: !!id,
  })
}

export function useCreateProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateProjectRequest) => {
      const response = await apiClient.post<ProjectResponse>('/projects', data)
      return response.data.data.project
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      toast.success('Project created successfully')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create project')
    },
  })
}

export function useUpdateProject(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: UpdateProjectRequest) => {
      const response = await apiClient.patch<ProjectResponse>(`/projects/${id}`, data)
      return response.data.data.project
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      queryClient.invalidateQueries({ queryKey: ['project', id] })
      toast.success('Project updated successfully')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update project')
    },
  })
}

export function useDeleteProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: number) => {
      await apiClient.delete(`/projects/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      toast.success('Project deleted successfully')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete project')
    },
  })
}

export function useCollaborators(projectId: number) {
  return useQuery({
    queryKey: ['collaborators', projectId],
    queryFn: async () => {
      const response = await apiClient.get<CollaboratorsResponse>(
        `/projects/${projectId}/collaborators`
      )
      return response.data.data.collaborators
    },
    enabled: !!projectId,
  })
}

export function useAddCollaborator(projectId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (userId: number) => {
      await apiClient.post(`/projects/${projectId}/collaborators`, { userId })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collaborators', projectId] })
      toast.success('Collaborator added successfully')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to add collaborator')
    },
  })
}

export function useRemoveCollaborator(projectId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (userId: number) => {
      await apiClient.delete(`/projects/${projectId}/collaborators/${userId}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collaborators', projectId] })
      toast.success('Collaborator removed successfully')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to remove collaborator')
    },
  })
}