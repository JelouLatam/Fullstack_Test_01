export class CreateTaskDto {
  title: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string;
  assigneeId?: string;
}

export class UpdateTaskDto {
  title?: string;
  description?: string;
  status?: 'pending' | 'in-progress' | 'completed';
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string;
  assigneeId?: string;
}

export class TaskFiltersDto {
  status?: string;
  priority?: string;
  assigneeId?: string;
  projectId?: string;
}
