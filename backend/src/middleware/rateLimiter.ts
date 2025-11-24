import rateLimit from "express-rate-limit";
import { getEnvNumberWithDefault } from "../utils/env";
import { RATE_LIMIT_MESSAGES, RATE_LIMIT_DEFAULTS } from "../config/constants";

/**
 * Rate limiter general para todas las rutas
 */
export const generalLimiter = rateLimit({
  windowMs: getEnvNumberWithDefault(
    "RATE_LIMIT_WINDOW_MS",
    RATE_LIMIT_DEFAULTS.WINDOW_MS
  ),
  max: getEnvNumberWithDefault(
    "RATE_LIMIT_MAX",
    RATE_LIMIT_DEFAULTS.MAX_REQUESTS
  ),
  message: RATE_LIMIT_MESSAGES.GENERAL,
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Rate limiter for login attempts
 */
export const loginLimiter = rateLimit({
  windowMs: getEnvNumberWithDefault(
    "AUTH_RATE_LIMIT_WINDOW_MS",
    RATE_LIMIT_DEFAULTS.WINDOW_MS
  ),
  max: getEnvNumberWithDefault(
    "AUTH_RATE_LIMIT_MAX",
    RATE_LIMIT_DEFAULTS.AUTH_MAX_REQUESTS
  ),
  message: RATE_LIMIT_MESSAGES.LOGIN,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `login:${req.ip}`,
  handler: (req, res) => {
    res.status(429).json({
      message: RATE_LIMIT_MESSAGES.LOGIN,
      retryAfter: RATE_LIMIT_DEFAULTS.RETRY_AFTER_SECONDS,
    });
  },
});

/**
 * Rate limiter for registration attempts
 */
export const registerLimiter = rateLimit({
  windowMs: getEnvNumberWithDefault(
    "AUTH_RATE_LIMIT_WINDOW_MS",
    RATE_LIMIT_DEFAULTS.WINDOW_MS
  ),
  max: getEnvNumberWithDefault(
    "AUTH_RATE_LIMIT_MAX",
    RATE_LIMIT_DEFAULTS.AUTH_MAX_REQUESTS
  ),
  message: RATE_LIMIT_MESSAGES.REGISTER,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `register:${req.ip}`,
  handler: (req, res) => {
    res.status(429).json({
      message: RATE_LIMIT_MESSAGES.REGISTER,
      retryAfter: RATE_LIMIT_DEFAULTS.RETRY_AFTER_SECONDS,
    });
  },
});

/**
 * Rate limiter for 2FA code verification
 * Stricter than login (5 attempts in 5 minutes)
 */
export const twoFactorLimiter = rateLimit({
  windowMs: getEnvNumberWithDefault(
    "TWO_FACTOR_RATE_LIMIT_WINDOW_MS",
    RATE_LIMIT_DEFAULTS.TWO_FACTOR_WINDOW_MS
  ),
  max: getEnvNumberWithDefault(
    "TWO_FACTOR_RATE_LIMIT_MAX",
    RATE_LIMIT_DEFAULTS.TWO_FACTOR_MAX_REQUESTS
  ),
  message: RATE_LIMIT_MESSAGES.TWO_FACTOR,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // No contar intentos exitosos
  keyGenerator: (req) => `2fa:${req.ip}`,
  handler: (req, res) => {
    res.status(429).json({
      message: RATE_LIMIT_MESSAGES.TWO_FACTOR,
      retryAfter: Math.floor(RATE_LIMIT_DEFAULTS.TWO_FACTOR_WINDOW_MS / 1000),
    });
  },
});

/**
 * Rate limiter for AI content generation
 * Stricter limits to prevent abuse and control costs
 */
export const aiLimiter = rateLimit({
  windowMs: getEnvNumberWithDefault(
    "AI_RATE_LIMIT_WINDOW_MS",
    RATE_LIMIT_DEFAULTS.WINDOW_MS
  ),
  max: getEnvNumberWithDefault(
    "AI_RATE_LIMIT_MAX",
    RATE_LIMIT_DEFAULTS.AI_MAX_REQUESTS
  ),
  message: RATE_LIMIT_MESSAGES.AI_GENERATE,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  keyGenerator: (req) => {
    const userId = (req as { userId?: string }).userId;
    return userId ? `ai:${userId}` : `ai:${req.ip}`;
  },
  handler: (req, res) => {
    res.status(429).json({
      message: RATE_LIMIT_MESSAGES.AI_GENERATE,
      retryAfter: Math.floor(RATE_LIMIT_DEFAULTS.WINDOW_MS / 1000),
    });
  },
});
