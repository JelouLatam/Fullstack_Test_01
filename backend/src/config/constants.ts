// Rate Limiting Messages
export const RATE_LIMIT_MESSAGES = {
  GENERAL: "Demasiadas solicitudes desde esta IP, por favor intenta más tarde.",
  LOGIN:
    "Demasiados intentos de inicio de sesión desde esta IP. Por favor, espera 15 minutos antes de intentar nuevamente.",
  REGISTER:
    "Demasiados intentos de registro desde esta IP. Por favor, espera 15 minutos antes de intentar nuevamente.",
  TWO_FACTOR:
    "Demasiados intentos de verificación de código. Por favor, espera unos minutos antes de intentar nuevamente o solicita un nuevo código.",
  AI_GENERATE:
    "Demasiadas solicitudes de generación de IA. Por favor, espera unos minutos antes de intentar nuevamente.",
} as const;

// Rate Limiting Defaults (valores por defecto, sobrescritos en rateLimiter.ts con variables de entorno)
export const RATE_LIMIT_DEFAULTS = {
  WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  MAX_REQUESTS: 100,
  AUTH_MAX_REQUESTS: 10,
  TWO_FACTOR_MAX_REQUESTS: 5,
  TWO_FACTOR_WINDOW_MS: 5 * 60 * 1000, // 5 minutes
  AI_MAX_REQUESTS: 10,
  RETRY_AFTER_SECONDS: 15 * 60, // 15 minutes in seconds
} as const;

// HTTP Status Messages
export const HTTP_MESSAGES = {
  NOT_FOUND: "Route not found",
  INTERNAL_ERROR: "Internal server error",
  UNAUTHORIZED: "Token de autenticación requerido",
  USER_NOT_FOUND: "Usuario no encontrado",
  INVALID_TOKEN: "Token inválido",
  EXPIRED_TOKEN: "Token expirado",
  AUTH_ERROR: "Error en autenticación",
  VALIDATION_ERROR: "Error de validación",
} as const;

// Request Limits (valores por defecto, pueden sobrescribirse con variables de entorno)
export const REQUEST_LIMITS = {
  JSON_SIZE: "10mb",
  URL_ENCODED_SIZE: "10mb",
} as const;

// Server Messages
export const SERVER_MESSAGES = {
  DB_CONNECTED: "[OK] Database connected successfully",
  SERVER_RUNNING: "[OK] Server running on",
  API_DOCS: "[INFO] API Documentation:",
  DB_ERROR: "[ERROR] Database connection error:",
} as const;

// Security Constants (valores por defecto, pueden sobrescribirse con variables de entorno)
export const SECURITY = {
  BCRYPT_SALT_ROUNDS: 10,
} as const;

// Pagination defaults (valores por defecto, pueden sobrescribirse con variables de entorno)
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
} as const;

// Task statuses (moved from utils/constants.ts)
export const TASK_STATUS = {
  PENDING: "pendiente",
  IN_PROGRESS: "en_progreso",
  COMPLETED: "completada",
} as const;

export type TaskStatus = (typeof TASK_STATUS)[keyof typeof TASK_STATUS];

// Task priorities (moved from utils/constants.ts)
export const TASK_PRIORITY = {
  LOW: "baja",
  MEDIUM: "media",
  HIGH: "alta",
} as const;

export type TaskPriority = (typeof TASK_PRIORITY)[keyof typeof TASK_PRIORITY];

// Project collaborator roles
export const COLLABORATOR_ROLE = {
  OWNER: "owner",
  COLLABORATOR: "collaborator",
} as const;

export type CollaboratorRole =
  (typeof COLLABORATOR_ROLE)[keyof typeof COLLABORATOR_ROLE];

// User roles
export const USER_ROLE = {
  SUPERADMIN: "SUPERADMIN",
  ADMIN: "ADMIN",
  USER: "USER",
} as const;

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE];

// AI Service Configuration (valores por defecto, sobrescritos en aiService.ts con variables de entorno)
export const AI_CONFIG = {
  MAX_USAGE_PER_DAY: 100,
  MAX_TOKENS_TASK: 800,
  MAX_TOKENS_PROJECT: 300,
  MAX_LENGTH_TASK: 2000,
  MAX_LENGTH_PROJECT: 1000,
  HISTORY_LIMIT: 50,
  MODEL: "llama-3.1-8b-instant",
  TEMPERATURE: 0.7,
} as const;

// Token Expiration Times (in minutes) - valores por defecto, pueden sobrescribirse con variables de entorno
export const TOKEN_EXPIRATION = {
  TWO_FACTOR_CODE: 15,
  PASSWORD_RESET: 60,
} as const;

// Email Configuration (valores por defecto, sobrescritos en emailService.ts con variables de entorno)
export const EMAIL_CONFIG = {
  // Default test SMTP configuration (Ethereal Email)
  TEST_SMTP: {
    HOST: "smtp.ethereal.email",
    PORT: 587,
    SECURE: false,
    USER: "ethereal.user@ethereal.email",
    PASS: "ethereal.pass",
  },
  // Email colors (for HTML templates) - valores por defecto
  COLORS: {
    PRIMARY: "#1A73E8",
    SUCCESS: "#16A34A",
    TEXT: "#333",
    TEXT_LIGHT: "#666",
    TEXT_MUTED: "#999",
    BORDER: "#e0e0e0",
    BACKGROUND: "#f8f9fa",
  },
  // Default email addresses
  DEFAULT_FROM: "noreply@taskflow.com",
  DEFAULT_APP_NAME: "TaskFlow",
} as const;
