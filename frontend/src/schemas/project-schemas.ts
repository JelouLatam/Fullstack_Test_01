import { z } from 'zod'

export const createProjectSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  description: z.string().optional(),
})

export const updateProjectSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters').optional(),
  description: z.string().optional(),
})

export const addCollaboratorSchema = z.object({
  userId: z.number().min(1, 'User ID is required'),
})

export type CreateProjectFormData = z.infer<typeof createProjectSchema>
export type UpdateProjectFormData = z.infer<typeof updateProjectSchema>
export type AddCollaboratorFormData = z.infer<typeof addCollaboratorSchema>