import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { RegisterUserDto, LoginUserDto } from '../dto/auth.dto';

export class AuthController {
  // Registrar usuario
  static async register(req: Request, res: Response) {
    try {
      const userData: RegisterUserDto = req.body;
      
      // Validaciones básicas
      if (!userData.email || !userData.password || !userData.name) {
        return res.status(400).json({ error: 'Email, password and name are required' });
      }

      if (userData.password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters long' });
      }

      const result = await AuthService.register(userData);
      
      // No enviar password en la respuesta
      const { password, ...userWithoutPassword } = result.user;
      
      res.status(201).json({
        message: 'User registered successfully',
        user: userWithoutPassword,
        token: result.token
      });
    } catch (error) {
      // CORRECCIÓN: Manejo seguro del error TypeScript
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      res.status(400).json({ error: errorMessage });
    }
  }

  // Login de usuario
  static async login(req: Request, res: Response) {
    try {
      const loginData: LoginUserDto = req.body;

      // Validaciones básicas
      if (!loginData.email || !loginData.password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }

      const result = await AuthService.login(loginData);
      
      // No enviar password en la respuesta
      const { password, ...userWithoutPassword } = result.user;
      
      res.status(200).json({
        message: 'Login successful',
        user: userWithoutPassword,
        token: result.token
      });
    } catch (error) {
      // CORRECCIÓN: Manejo seguro del error TypeScript
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      res.status(401).json({ error: errorMessage });
    }
  }

  // Obtener perfil de usuario
  static async getProfile(req: Request, res: Response) {
    try {
      // El userId viene del middleware de autenticación
      const userId = (req as any).userId;
      const user = await AuthService.getProfile(userId);
      
      // No enviar password en la respuesta
      const { password, ...userWithoutPassword } = user;
      
      res.status(200).json({ user: userWithoutPassword });
    } catch (error) {
      // CORRECCIÓN: Manejo seguro del error TypeScript
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      res.status(404).json({ error: errorMessage });
    }
  }
}
