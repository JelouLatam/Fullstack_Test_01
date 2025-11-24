import { object, string, size, refine } from 'superstruct';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const RegisterSchema = object({
  email: refine(string(), 'email', (value) => emailRegex.test(value)),
  password: size(string(), 8, 100),
  name: size(string(), 2, 255),
});

export type RegisterDto = typeof RegisterSchema['TYPE'];