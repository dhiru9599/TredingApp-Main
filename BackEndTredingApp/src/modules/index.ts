import { Application } from 'express';
import { UserRouter } from './user/user.router';

export default function initializeModules(app: Application): void {
  app.use('/api/users', UserRouter);
}
