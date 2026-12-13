import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { HttpError } from "../utils/httpError";

type Source = "body" | "query";

/**
 * Valida req.body o req.query con un esquema zod. Si falla responde 400 con la lista
 * de campos incorrectos; si pasa, deja los datos ya limpios y tipados en req.validated.
 */
export const validate =
  (schema: ZodType, source: Source = "body") =>
  (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const errors = result.error.issues.map((i) => ({ field: i.path.join("."), message: i.message }));
      return next(new HttpError(400, "Datos inválidos", errors));
    }
    (req as Request & { validated: unknown }).validated = result.data;
    next();
  };

/** Lee los datos validados con el tipo esperado. */
export function validated<T>(req: Request): T {
  return (req as Request & { validated: T }).validated;
}
