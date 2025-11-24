import { Request, Response } from 'express';
import { AuthService } from '@features/auth/services/auth.service';

export class GetProfileController {
  constructor(private authService: AuthService) { }

  async handle(req: Request, res: Response): Promise<void> {
    const user = await this.authService.getProfile(req.user!.id);
    res.json({
      status: 'success',
      data: { user },
    });
  }
}