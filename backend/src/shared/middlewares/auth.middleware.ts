import type { Request, Response, NextFunction } from 'express';
import { UnauthorizedException } from '@shared/exceptions';
import { AuthService } from '@features/auth/services/auth.service';

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('No token provided');
    }

    const token = authHeader.substring(7);
    const authService = req.container.resolve<AuthService>('authService');
    const payload = authService.verifyToken(token);

    req.user = {
      id: payload.userId,
      email: payload.email,
    };

    next();
  } catch (error) {
    next(error);
  }
};