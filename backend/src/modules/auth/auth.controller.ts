import { Request, Response } from "express";
import { AuthService } from "./auth.service";
import { registerSchema, loginSchema } from "./auth.validation";

const service = new AuthService();

export class AuthController {
  async register(req: Request, res: Response) {
    try {
      const data = registerSchema.parse(req.body);
      const user = await service.register(data);
      return res.json({ message: "User created", user });
    } catch (err: any) {
      return res.status(400).json({ message: err.message });
    }
  }

  async login(req: Request, res: Response) {
    try {
      const data = loginSchema.parse(req.body);
      const result = await service.login(data);
      return res.json(result);
    } catch (err: any) {
      return res.status(400).json({ message: err.message });
    }
  }

  async profile(req: Request, res: Response) {
    const user = await service.profile(req.user!.id);
    return res.json(user);
  }
}
