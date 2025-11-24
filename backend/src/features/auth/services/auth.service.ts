import bcrypt from 'bcryptjs';
import jwt, { type Secret, type SignOptions } from 'jsonwebtoken';
import { env } from '@config/env';
import { IUserRepository } from '@shared/repositories/user.repository.interface';
import { RegisterDto, LoginDto } from '@features/auth/schemas';
import { ConflictException, UnauthorizedException, NotFoundException } from '@shared/exceptions';
import { User } from '@/shared/db/schema';

export class AuthService {
  constructor(private userRepository: IUserRepository) { }

  async register(dto: RegisterDto): Promise<{ user: Omit<User, 'password'>; token: string }> {
    const exists = await this.userRepository.findByEmail(dto.email);
    if (exists) {
      throw new ConflictException('Email already registered');
    }

    const password = await bcrypt.hash(dto.password, 10);

    const user = await this.userRepository.create({
      email: dto.email,
      password,
      name: dto.name,
    });

    const token = this.generateToken(user.id, user.email);
    const { password: _, ...userWithoutPassword } = user;

    return { user: userWithoutPassword, token };
  }

  async login(dto: LoginDto): Promise<{ user: Omit<User, 'password'>; token: string }> {
    const user = await this.userRepository.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isValid = await bcrypt.compare(dto.password, user.password);
    if (!isValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.generateToken(user.id, user.email);
    const { password: _, ...userWithoutPassword } = user;

    return { user: userWithoutPassword, token };
  }

  async getProfile(userId: number): Promise<Omit<User, 'password'>> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User');
    }

    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  private generateToken(userId: number, email: string): string {
    const payload = { userId, email };
    return jwt.sign(
      payload,
      env.JWT_SECRET as Secret,
      { expiresIn: env.JWT_EXPIRES_IN } as SignOptions
    );
  }

  verifyToken(token: string): { userId: number; email: string } {
    try {
      const decoded = jwt.verify(token, env.JWT_SECRET) as any;
      return { userId: decoded.userId, email: decoded.email };
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
