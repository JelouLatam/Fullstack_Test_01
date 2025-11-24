import { object, string } from 'superstruct';

export const LoginSchema = object({
  email: string(),
  password: string(),
});

export type LoginDto = typeof LoginSchema['TYPE'];