export interface Project {
  id: number
  name: string
  description: string | null
  ownerId: number
  ownerName: string
  ownerEmail: string
  isCollaborator?: boolean
  createdAt: string
  updatedAt: string
}

export interface Collaborator {
  id: number
  name: string
  email: string
  addedAt: string
}

export interface ProjectsResponse {
  status: string
  data: {
    projects: Project[]
    total: number
    page: number
    totalPages: number
  }
}

export interface ProjectResponse {
  status: string
  data: {
    project: Project
  }
}

export interface CollaboratorsResponse {
  status: string
  data: {
    collaborators: Collaborator[]
  }
}

export interface CreateProjectRequest {
  name: string
  description?: string
}

export interface UpdateProjectRequest {
  name?: string
  description?: string
}