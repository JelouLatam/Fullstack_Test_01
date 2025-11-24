import { Task, NewTask } from '@shared/db/schema';

export interface TaskWithAssignee extends Task {
  assigneeName?: string | null;
  assigneeEmail?: string | null;
}

export interface TaskFilters {
  projectId?: number;
  status?: string;
  priority?: string;
  assignedTo?: number;
}

export interface ITaskRepository {
  findById(id: number): Promise<TaskWithAssignee | null>;
  findByFilters(filters: TaskFilters): Promise<TaskWithAssignee[]>;
  create(task: Omit<NewTask, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task>;
  update(id: number, data: Partial<Omit<Task, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>>): Promise<Task>;
  delete(id: number): Promise<void>;
  countByProject(projectId: number): Promise<number>;
  countByStatus(projectId: number, status: string): Promise<number>;
}