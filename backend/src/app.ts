import express, { type Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from '@config/env';
import { injectContainer } from '@/shared/middlewares/inyectContainer.middleware';
import { errorHandler } from '@/shared/middlewares/errorHandler.midlleware';
import { router } from '@features/auth/routes';
import { NotFoundException } from '@shared/exceptions';

const app: Express = express();

app.use(helmet());
app.use(cors({ origin: env.allowedOrigins, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// DI container injection
app.use(injectContainer);

// Health check
app.get('/health', (_, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
app.use('/api/v1/auth', router);

app.all("*", () => {
  throw new NotFoundException();
});

app.use(errorHandler);

export { app };
