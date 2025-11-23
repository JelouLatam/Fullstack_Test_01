import { env } from '@config/env.js';
import { logger } from '@shared/utils/logger.js';
import { app } from './app';

const server = app.listen(env.PORT, () => {
  logger.info(`Environment: ${env.NODE_ENV}`);
  logger.info(`Server running on port ${env.PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, closing server gracefully');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});