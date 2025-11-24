import express, { type Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from '@config/env';
import { injectContainer } from '@/shared/middlewares/inyectContainer.middleware';
import { errorHandler } from '@/shared/middlewares/errorHandler.midlleware';
import { authRoutes } from '@features/auth/routes';
import { NotFoundException } from '@shared/exceptions';
import { projectRoutes } from './features/projects/routes';
import { taskRoutes } from './features/tasks/routes/task.routes';
import { dashboardRouter } from './features/dashboard/routes';
import swaggerUi from 'swagger-ui-express';
import { swaggerDocument } from './config/swagger';

const app: Express = express();

app.use(helmet());
app.use(cors({ origin: env.allowedOrigins, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// DI container injection
app.use(injectContainer);

// Swagger setup
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Health check
app.get('/health', (_, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/projects', projectRoutes);
app.use('/api/v1/tasks', taskRoutes);
app.use('/api/v1/dashboard', dashboardRouter);

app.all("*", () => {
  throw new NotFoundException();
});

app.use(errorHandler);

export { app };
