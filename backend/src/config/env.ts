import "dotenv/config";
import { z } from "zod";

/**
 * Lee las variables de entorno UNA sola vez y las valida con zod.
 * Si falta algo o es inválido, el servidor se detiene al arrancar con un mensaje claro,
 * en lugar de fallar más tarde con errores raros.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),

  DB_HOST: z.string().min(1).default("localhost"),
  DB_PORT: z.coerce.number().int().positive().default(3306),
  DB_NAME: z.string().min(1).default("project_management"),
  DB_USER: z.string().min(1).default("app"),
  DB_PASSWORD: z.string().default("app_password"),

  JWT_SECRET: z.string().min(16, "JWT_SECRET debe tener al menos 16 caracteres"),
  JWT_EXPIRES_IN: z.string().min(1).default("7d"),

  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(15 * 60 * 1000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(300),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(20),

  CORS_ORIGIN: z.string().min(1).default("http://localhost:5173,http://127.0.0.1:5173"),
});

const parsed = envSchema
  .refine((e) => !(e.NODE_ENV === "production" && e.JWT_SECRET.includes("change-this")), {
    path: ["JWT_SECRET"],
    message: "En producción debes cambiar el JWT_SECRET de ejemplo por uno propio y largo",
  })
  .safeParse(process.env);

if (!parsed.success) {
  console.error("Variables de entorno inválidas:");
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = parsed.data;
export type Env = typeof env;
