import { HttpException } from './http.exception.js';

export interface ValidationError {
  field: string;
  message: string;
}

export class UnprocessableEntityException extends HttpException {
  constructor(
    public readonly errors: ValidationError[],
    message: string = 'Validation failed'
  ) {
    super(422, message);
  }
}