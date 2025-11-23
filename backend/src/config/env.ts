import { config } from 'dotenv';
import { assert, object, string, number } from 'superstruct';

config();

const EnvSchema = object({
  NODE_ENV: string(),
  PORT: number(),
  LOG_LEVEL: string(),
  DATABASE_HOST: string(),
  DATABASE_PORT: number(),
  DATABASE_USER: string(),
  DATABASE_PASSWORD: string(),
  DATABASE_NAME: string(),
  JWT_SECRET: string(),
  JWT_EXPIRES_IN: string(),
  ALLOWED_ORIGINS: string(),
});

const rawEnv = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  PORT: parseInt(process.env.PORT || '3000'),
  DATABASE_HOST: process.env.DATABASE_HOST,
  DATABASE_PORT: parseInt(process.env.DATABASE_PORT || '3306'),
  DATABASE_USER: process.env.DATABASE_USER,
  DATABASE_PASSWORD: process.env.DATABASE_PASSWORD,
  DATABASE_NAME: process.env.DATABASE_NAME,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS || '',
};

assert(rawEnv, EnvSchema);

export const env = {
  ...rawEnv,
  isDev: rawEnv.NODE_ENV === 'development',
  isProd: rawEnv.NODE_ENV === 'production',
  allowedOrigins: rawEnv.ALLOWED_ORIGINS.split(','),
};