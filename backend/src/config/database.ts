// backend/src/config/database.ts
import { DataSource } from 'typeorm';
import { User } from '../entities/User';
import { Project } from '../entities/Project';
import { Task } from '../entities/Task';
import dotenv from 'dotenv';

dotenv.config();

// Configuración basada en entorno
const isTest = process.env.NODE_ENV === 'test';

const dbConfig = {
  host: isTest ? 'localhost' : (process.env.DB_HOST || 'mysql'),
  port: isTest ? 3307 : parseInt(process.env.DB_PORT || '3306'),
  username: isTest ? 'test_user' : (process.env.DB_USERNAME || 'smart'),
  password: isTest ? 'test_password' : (process.env.DB_PASSWORD || 'Sm@r7_202S$'),
  database: isTest ? 'test_db' : (process.env.DB_NAME || 'smart'),
};

console.log(`📊 Database Config - Environment: ${process.env.NODE_ENV}`);
console.log(`📊 Database Config - Host: ${dbConfig.host}:${dbConfig.port}`);
console.log(`📊 Database Config - Database: ${dbConfig.database}`);

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: dbConfig.host,
  port: dbConfig.port,
  username: dbConfig.username,
  password: dbConfig.password,
  database: dbConfig.database,
  synchronize: isTest || process.env.NODE_ENV !== 'production', // Siempre sync en test
  logging: isTest ? false : true, // No logging en tests
  entities: [User, Project, Task],
  migrations: [],
  subscribers: [],
});

module.exports = { AppDataSource };

