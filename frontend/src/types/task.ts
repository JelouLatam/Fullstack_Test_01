export interface Task {
  id: number
  projectId: number
  title: string
  description: string | null
  status: 'pending' | 'in_progress' | 'done'
  priority: 'low' | 'medium' | 'high'
  assignedTo: number | null
  assigneeName: string | null
  assigneeEmail: string | null
  createdAt: string
  updatedAt: string
}

export interface TasksResponse {
  status: string
  data: {
    tasks: Task[]
  }
}

export interface TaskResponse {
  status: string
  data: {
    task: Task
  }
}

export interface CreateTaskRequest {
  projectId: number
  title: string
  description?: string
  status?: 'pending' | 'in_progress' | 'done'
  priority?: 'low' | 'medium' | 'high'
  assignedTo?: number
}

export interface UpdateTaskRequest {
  title?: string
  description?: string
  status?: 'pending' | 'in_progress' | 'done'
  priority?: 'low' | 'medium' | 'high'
  assignedTo?: number
}

export const TaskStatus = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  DONE: 'done',
} as const

export const TaskPriority = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
} as const