import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { User } from "../models";
import { HttpError } from "../utils/httpError";

/** Exige un header `Authorization: Bearer <token>` válido y que el usuario aún exista. */
export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) throw new HttpError(401, "Token requerido");

    let payload: jwt.JwtPayload;
    try {
      payload = jwt.verify(header.slice(7), env.JWT_SECRET, { algorithms: ["HS256"] }) as jwt.JwtPayload;
    } catch {
      throw new HttpError(401, "Token inválido o expirado");
    }

    const userId = Number(payload.sub);
    const exists = Number.isInteger(userId) && (await User.count({ where: { id: userId } })) > 0;
    if (!exists) throw new HttpError(401, "Token inválido o expirado");

    req.userId = userId;
    next();
  } catch (err) {
    next(err);
  }
}
