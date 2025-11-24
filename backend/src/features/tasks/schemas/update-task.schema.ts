import { object, string, size, optional, enums, number, integer, min } from 'superstruct';

export const UpdateTaskSchema = object({
  title: optional(size(string(), 3, 255)),
  description: optional(string()),
  status: optional(enums(['pendiente', 'en progreso', 'completada'])),
  priority: optional(enums(['baja', 'media', 'alta'])),
  assignedTo: optional(min(integer(), 1)),
});

export type UpdateTaskDto = typeof UpdateTaskSchema['TYPE'];