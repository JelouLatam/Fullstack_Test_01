import type { Request, Response, NextFunction } from 'express';
import { env } from '@config/env.js';
import { HttpException, UnprocessableEntityException } from '@shared/exceptions';
import { logger } from '@shared/utils/logger';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  logger.error({
    err,
    ip: req.ip,
    url: req.url,
    method: req.method,
  });

  if (err instanceof UnprocessableEntityException) {
    return res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
      errors: err.errors,
    });
  }

  if (err instanceof HttpException) {
    return res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
    });
  }

  return res.status(500).json({
    status: 'error',
    message: env.isDev ? err.message : 'Internal server error',
    ...(env.isDev && { stack: err.stack }),
  });
};
