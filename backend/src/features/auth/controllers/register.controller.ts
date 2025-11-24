import { Request, Response } from 'express';
import { AuthService } from '@features/auth/services/auth.service';

export class RegisterController {
  constructor(private authService: AuthService) {}

  async handle(req: Request, res: Response): Promise<void> {
    const result = await this.authService.register(req.body);
    res.status(201).json({
      status: 'success',
      data: result,
    });
  }
}