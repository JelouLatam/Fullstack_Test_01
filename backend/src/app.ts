import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from '@config/env.js';
import { injectContainer } from '@/shared/middlewares/inyectContainer.middleware';
import { errorHandler } from '@/shared/middlewares/errorHandler.midlleware';

const app: express.Express = express();

app.use(helmet());
app.use(cors({ origin: env.allowedOrigins, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// DI container injection
app.use(injectContainer);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

export { app };
