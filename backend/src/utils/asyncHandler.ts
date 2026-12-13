import type { NextFunction, Request, RequestHandler, Response } from "express";

/** Express 4 no captura errores de funciones async; este envoltorio los manda al errorHandler. */
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    fn(req, res, next).catch(next);
  };
