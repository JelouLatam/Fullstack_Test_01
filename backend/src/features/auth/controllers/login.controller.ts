import { Request, Response } from 'express';
import { AuthService } from '@features/auth/services/auth.service';

export class LoginController {
  constructor(private authService: AuthService) {}

  async handle(req: Request, res: Response): Promise<void> {
    const result = await this.authService.login(req.body);
    res.json({
      status: 'success',
      data: result,
    });
  }
}