import { object, number, integer, min } from 'superstruct';

export const AddCollaboratorSchema = object({
  userId: min(integer(), 1),
});

export type AddCollaboratorDto = typeof AddCollaboratorSchema['TYPE'];