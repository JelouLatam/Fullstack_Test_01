import { TaskPriority, TaskStatus } from '@/shared/db/schema';
import { object, optional, enums, integer, min } from 'superstruct';

export const FilterTasksSchema = object({
  projectId: optional(min(integer(), 1)),
  status: optional(enums([TaskStatus.PENDING, TaskStatus.IN_PROGRESS, TaskStatus.DONE])),
  priority: optional(enums([TaskPriority.LOW, TaskPriority.MEDIUM, TaskPriority.HIGH])),
  assignedTo: optional(integer()),
});

export type FilterTasksDto = typeof FilterTasksSchema['TYPE'];