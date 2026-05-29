import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../config/database";
import { User } from "../models/User";
import { getEnv } from "../utils/env";
import { HTTP_MESSAGES } from "../config/constants";
import { logger } from "../utils/logger";

/**
 * JWT authentication middleware
 * Verifies JWT token and adds user to request
 */
export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(" ")[1];

    if (!token) {
      res.status(401).json({ message: HTTP_MESSAGES.UNAUTHORIZED });
      return;
    }

    const decoded = jwt.verify(token, getEnv("JWT_SECRET")) as {
      userId: string;
    };

    const userRepository = AppDataSource.getRepository(User);
    const user = await userRepository.findOne({
      where: { id: decoded.userId },
      select: ["id", "email", "name", "role", "createdAt", "updatedAt"],
    });

    if (!user) {
      res.status(401).json({ message: HTTP_MESSAGES.USER_NOT_FOUND });
      return;
    }

    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
    req.userId = user.id;
    req.userRole = user.role;

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      logger.warn({ ip: req.ip, path: req.path }, "Invalid JWT token");
      res.status(401).json({ message: HTTP_MESSAGES.INVALID_TOKEN });
      return;
    }
    if (error instanceof jwt.TokenExpiredError) {
      logger.warn({ ip: req.ip, path: req.path }, "Expired JWT token");
      res.status(401).json({ message: HTTP_MESSAGES.EXPIRED_TOKEN });
      return;
    }
    logger.error(
      { ip: req.ip, path: req.path, err: error as Error },
      "Authentication error"
    );
    res.status(500).json({ message: HTTP_MESSAGES.AUTH_ERROR });
  }
};
