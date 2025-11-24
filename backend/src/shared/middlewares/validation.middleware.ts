import { Request, Response, NextFunction } from 'express';
import { Struct } from 'superstruct';
import { UnprocessableEntityException } from '@shared/exceptions/index';

export const validate = (schema: Struct<any, any>) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const [error] = schema.validate(req.body);

      if (error) {
        const errors = error.failures().map((failure) => ({
          field: failure.path.join('.') || 'body',
          message: failure.message,
        }));

        throw new UnprocessableEntityException(errors);
      }

      next();
    } catch (err) {
      next(err);
    }
  };
};