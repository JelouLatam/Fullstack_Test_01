import { HttpException } from './http.exception.js';

export class NotFoundException extends HttpException {
  constructor(resource: string = 'Resource') {
    super(404, `${resource} not found`);
  }
}