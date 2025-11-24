import { object, integer, min, defaulted } from 'superstruct';

export const ListProjectsSchema = object({
  page: defaulted(min(integer(), 1), 1),
  limit: defaulted(min(integer(), 1), 10),
});

export type ListProjectsDto = typeof ListProjectsSchema['TYPE'];