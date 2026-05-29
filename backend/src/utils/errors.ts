import type { Response } from "express";
import { logger } from "./logger";
import { isDevelopment } from "./env";

/**
 * Custom API error class
 */
export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Centralized error handler
 */
export const errorHandler = (err: Error | AppError, res: Response): void => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      message: err.message,
      ...(isDevelopment() && { stack: err.stack }),
    });
    return;
  }

  // Unexpected error
  logger.error(
    { err, message: err.message },
    "Unhandled error in errorHandler"
  );
  res.status(500).json({
    message: "Error interno del servidor",
    ...(isDevelopment() && {
      error: err.message,
      stack: err.stack,
    }),
  });
};

/**
 * Common error factories
 */
export const Errors = {
  NOT_FOUND: (resource: string = "Recurso") =>
    new AppError(`${resource} no encontrado`, 404),
  UNAUTHORIZED: () => new AppError("No autorizado", 401),
  FORBIDDEN: () => new AppError("No tienes permisos para esta acción", 403),
  BAD_REQUEST: (message: string = "Solicitud inválida") =>
    new AppError(message, 400),
  VALIDATION_ERROR: (message: string = "Error de validación") =>
    new AppError(message, 400),
  CONFLICT: (message: string = "Conflicto") => new AppError(message, 409),
  TOO_MANY_REQUESTS: (message: string = "Demasiadas solicitudes") =>
    new AppError(message, 429),
  INTERNAL_SERVER_ERROR: (message: string = "Error interno del servidor") =>
    new AppError(message, 500),
};
