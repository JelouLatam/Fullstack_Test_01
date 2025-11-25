import { TaskPriority, TaskStatus } from '@/shared/db/schema';
import { object, string, size, optional, enums, number, integer, min } from 'superstruct';

export const CreateTaskSchema = object({
  projectId: min(integer(), 1),
  title: size(string(), 3, 255),
  description: optional(string()),
  status: optional(enums([TaskStatus.PENDING, TaskStatus.IN_PROGRESS, TaskStatus.DONE])),
  priority: optional(enums([TaskPriority.LOW, TaskPriority.MEDIUM, TaskPriority.HIGH])),
  assignedTo: optional(min(integer(), 1)),
});

export type CreateTaskDto = typeof CreateTaskSchema['TYPE'];