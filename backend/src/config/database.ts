// Load environment variables first
import dotenv from "dotenv";
dotenv.config();

import { DataSource } from "typeorm";
import path from "path";
import { User } from "../models/User";
import { Project } from "../models/Project";
import { ProjectCollaborator } from "../models/ProjectCollaborator";
import { Task } from "../models/Task";
import { PasswordResetToken } from "../models/PasswordResetToken";
import { AIContent } from "../models/AIContent";
import { getEnv, getEnvNumber, isDevelopment } from "../utils/env";

export const AppDataSource = new DataSource({
  type: "mysql",
  host: getEnv("DB_HOST"),
  port: getEnvNumber("DB_PORT"),
  username: getEnv("DB_USERNAME"),
  password: getEnv("DB_PASSWORD"),
  database: getEnv("DB_DATABASE"),
  synchronize: isDevelopment(), // Auto-sync in dev only
  logging: isDevelopment(),
  entities: [User, Project, ProjectCollaborator, Task, PasswordResetToken, AIContent],
  migrations: isDevelopment()
    ? [path.join(__dirname, "../migrations/**/*.ts")]
    : [
        path.join(__dirname, "../migrations/1700000000000-CreateUsersTable.js"),
        path.join(__dirname, "../migrations/1700000100000-CreateProjectsTable.js"),
        path.join(__dirname, "../migrations/1700000200000-CreateProjectCollaboratorsTable.js"),
        path.join(__dirname, "../migrations/1700000300000-CreateTasksTable.js"),
        path.join(__dirname, "../migrations/1700000400000-AddCreatedByIdToTasks.js"),
        path.join(__dirname, "../migrations/1735689600000-AddTwoFactorAuthFields.js"),
        path.join(__dirname, "../migrations/1735690000000-CreatePasswordResetTokensTable.js"),
        path.join(__dirname, "../migrations/1736202808000-CreateAIContentsTable.js"),
        path.join(__dirname, "../migrations/1736300000000-AddUserRole.js"),
      ],
  migrationsTableName: "migrations",
  migrationsRun: false,
});
