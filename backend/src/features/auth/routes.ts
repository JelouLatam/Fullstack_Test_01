import { Router } from 'express';
// import { AwilixContainer } from 'awilix';
import { asyncHandler } from '@shared/middlewares/asyncHandler.middleware';
import { validate } from '@shared/middlewares/validation.middleware';
import { authenticate } from '@shared/middlewares/auth.middleware';
import { RegisterSchema, LoginSchema } from './schemas';
import { RegisterController } from './controllers/register.controller';
import { LoginController } from './controllers/login.controller';
import { GetProfileController } from './controllers/get-profile.controller';
import { container } from '@/config/container';

const router: Router = Router();

const registerController = container.resolve<RegisterController>('registerController');
const loginController = container.resolve<LoginController>('loginController');
const getProfileController = container.resolve<GetProfileController>('getProfileController');

router.post(
  '/register',
  validate(RegisterSchema),
  asyncHandler(registerController.handle.bind(registerController))
);

router.post(
  '/login',
  validate(LoginSchema),
  asyncHandler(loginController.handle.bind(loginController))
);

router.get(
  '/profile',
  authenticate,
  asyncHandler(getProfileController.handle.bind(getProfileController))
);

export { router as authRoutes };
