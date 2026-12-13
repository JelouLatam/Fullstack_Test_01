import { rateLimit } from "express-rate-limit";
import { env } from "../config/env";

const message = { message: "Demasiadas peticiones, intenta de nuevo más tarde" };

/** Límite general para toda la API. */
export const apiLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: env.RATE_LIMIT_MAX,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message,
});

/** Límite más estricto para login/registro: frena la fuerza bruta de contraseñas. */
export const authLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: env.AUTH_RATE_LIMIT_MAX,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message,
});
