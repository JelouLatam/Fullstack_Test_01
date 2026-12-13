import { NextFunction, Request, Response } from "express";
import { HttpError } from "../utils/httpError";

/** Responde 404 cuando ninguna ruta coincidió. */
export function notFound(_req: Request, _res: Response, next: NextFunction): void {
  next(new HttpError(404, "Ruta no encontrada"));
}

/**
 * Manejador central de errores (siempre es el ÚLTIMO middleware).
 * Formato único de respuesta: { message, errors? }
 */
// Express reconoce un manejador de errores por sus 4 parámetros: no quites `_next`.
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message, ...(err.errors ? { errors: err.errors } : {}) });
    return;
  }

  // JSON mal formado en el cuerpo de la petición
  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({ message: "JSON inválido" });
    return;
  }

  // Error inesperado: lo registramos en el servidor pero NO exponemos detalles al cliente
  console.error(err);
  res.status(500).json({ message: "Error interno del servidor" });
}
