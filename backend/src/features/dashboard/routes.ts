import { Router } from 'express';
import { asyncHandler } from '@shared/middlewares/asyncHandler.middleware';
import { authenticate } from '@shared/middlewares/auth.middleware';
import { GetDashboardController } from '@features/dashboard/controllers/get-dashboard.controller';
import { container } from '@/config/container';

const router: Router = Router();

const getDashboardController = container.resolve<GetDashboardController>('getDashboardController');

router.use(authenticate);

router.get('/', asyncHandler(getDashboardController.handle.bind(getDashboardController)));

export { router as dashboardRouter };