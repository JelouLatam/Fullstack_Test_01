import { object, string, size, optional } from 'superstruct';

export const CreateProjectSchema = object({
  name: size(string(), 3, 255),
  description: optional(string()),
});

export type CreateProjectDto = typeof CreateProjectSchema['TYPE'];
