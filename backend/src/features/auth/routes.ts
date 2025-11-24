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

// export const createAuthRouter = (container: AwilixContainer): Router => {
const router: Router = Router();

// Resolver controllers con tipado fuerte
const registerController = container.resolve<RegisterController>('registerController');
const loginController = container.resolve<LoginController>('loginController');
const getProfileController = container.resolve<GetProfileController>('getProfileController');

// POST /auth/register
router.post(
  '/register',
  validate(RegisterSchema),
  asyncHandler(registerController.handle.bind(registerController))
);

// POST /auth/login
router.post(
  '/login',
  validate(LoginSchema),
  asyncHandler(loginController.handle.bind(loginController))
);

// GET /auth/profile
router.get(
  '/profile',
  authenticate,
  asyncHandler(getProfileController.handle.bind(getProfileController))
);

// return router;
export { router };
// };