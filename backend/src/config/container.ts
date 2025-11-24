import { createContainer, asClass, asValue, InjectionMode } from 'awilix';
import { db } from './db';
import { logger } from '@shared/utils/logger';
import { UserMysqlRepository } from '@shared/repositories/user.repository';

// Auth
import { AuthService } from '@features/auth/services/auth.service';
import { RegisterController } from '@features/auth/controllers/register.controller';
import { LoginController } from '@features/auth/controllers/login.controller';
import { GetProfileController } from '@features/auth/controllers/get-profile.controller';

export const container = createContainer({
  injectionMode: InjectionMode.CLASSIC,
});

container.register({
  // Base
  db: asValue(db),
  logger: asValue(logger),

  // Shared repositories
  userRepository: asClass(UserMysqlRepository).singleton(),

  // Auth module
  authService: asClass(AuthService).scoped(),
  registerController: asClass(RegisterController).scoped(),
  loginController: asClass(LoginController).scoped(),
  getProfileController: asClass(GetProfileController).scoped(),
});

export type AppContainer = typeof container;