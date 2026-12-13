import type { Request } from "express";
import { HttpError } from "./httpError";

/** Devuelve el id del usuario autenticado (lo pone el middleware authenticate). */
export function currentUserId(req: Request): number {
  if (!req.userId) throw new HttpError(401, "No autenticado");
  return req.userId;
}

/** Convierte un parámetro de ruta a entero positivo o responde 400. */
export function parseId(value: string | string[] | undefined, label = "id"): number {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) throw new HttpError(400, `${label} inválido`);
  return n;
}
