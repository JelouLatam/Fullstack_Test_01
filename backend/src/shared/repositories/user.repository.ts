import { eq } from 'drizzle-orm';
import { MySql2Database } from 'drizzle-orm/mysql2';
import { users, User, NewUser } from '@/shared/db/schema';
import { IUserRepository } from './user.repository.interface';

export class UserMysqlRepository implements IUserRepository {
  constructor(private db: MySql2Database) { }

  async findByEmail(email: string): Promise<User | null> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    return user || null;
  }

  async findById(id: number): Promise<User | null> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    return user || null;
  }

  async create(userData: Omit<NewUser, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    const [result] = await this.db
      .insert(users)
      .values(userData);

    const [newUser] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, result.insertId))
      .limit(1);

    return newUser;
  }
}
