import type { Request, Response, NextFunction } from 'express';
import { container } from '@config/container.js';

export const injectContainer = (req: Request, _: Response, next: NextFunction) => {
  req.container = container.createScope();
  next();
};