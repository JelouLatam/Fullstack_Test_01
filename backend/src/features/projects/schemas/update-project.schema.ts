import { object, string, size, optional } from 'superstruct';

export const UpdateProjectSchema = object({
  name: optional(size(string(), 3, 255)),
  description: optional(string()),
});

export type UpdateProjectDto = typeof UpdateProjectSchema['TYPE'];