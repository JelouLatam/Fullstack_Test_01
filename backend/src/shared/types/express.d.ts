import { AppContainer } from '@config/container';

declare global {
  namespace Express {
    interface Request {
      container: AppContainer;
      user?: {
        id: number;
        email: string;
      };
    }
  }
}
