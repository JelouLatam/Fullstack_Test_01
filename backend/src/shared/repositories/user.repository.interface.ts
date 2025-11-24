import { User, NewUser } from '@/shared/db/schema';

export interface IUserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: number): Promise<User | null>;
  create(user: Omit<NewUser, 'id' | 'createdAt' | 'updatedAt'>): Promise<User>;
}