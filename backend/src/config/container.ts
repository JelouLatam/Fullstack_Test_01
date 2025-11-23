import { createContainer, asClass, asFunction, asValue, InjectionMode } from 'awilix';
import { db } from './db.js';
import { logger } from '@shared/utils/logger.js';

export const container = createContainer({
  injectionMode: InjectionMode.CLASSIC,
});

container.register({
  db: asValue(db),
  logger: asValue(logger),
});

export type AppContainer = typeof container;