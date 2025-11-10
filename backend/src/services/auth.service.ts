import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '../config/database';
import { User } from '../entities/User';
import { RegisterUserDto, LoginUserDto } from '../dto/auth.dto';

const userRepository = AppDataSource.getRepository(User);

export class AuthService {
  // Registrar nuevo usuario
  static async register(userData: RegisterUserDto): Promise<{ user: User; token: string }> {
    // Verificar si el usuario ya existe
    const existingUser = await userRepository.findOne({ where: { email: userData.email } });
    if (existingUser) {
      throw new Error('User already exists with this email');
    }

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(userData.password, 12);

    // Crear usuario
    const user = userRepository.create({
      email: userData.email,
      password: hashedPassword,
      name: userData.name,
    });

    await userRepository.save(user);

    // CORRECCIÓN SIMPLIFICADA: JWT sin problemas de tipos
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET as string,
      { expiresIn: '7d' } // Usar valor directo en lugar de variable
    );

    return { user, token };
  }

  // Login de usuario
  static async login(loginData: LoginUserDto): Promise<{ user: User; token: string }> {
    // Buscar usuario por email
    const user = await userRepository.findOne({ where: { email: loginData.email } });
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verificar contraseña
    const isPasswordValid = await bcrypt.compare(loginData.password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // CORRECCIÓN SIMPLIFICADA: JWT sin problemas de tipos
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET as string,
      { expiresIn: '7d' } // Usar valor directo en lugar de variable
    );

    return { user, token };
  }

  // Obtener perfil de usuario
  static async getProfile(userId: string): Promise<User> {
    const user = await userRepository.findOne({ 
      where: { id: userId },
      relations: ['ownedProjects', 'collaboratedProjects', 'assignedTasks']
    });
    
    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }
}
