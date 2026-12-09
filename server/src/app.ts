import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { connectDatabase } from './config/database.js';
import { getConfig } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { adminLeadRouter, publicLeadRouter } from './modules/leads/lead.routes.js';
import { AppError } from './utils/AppError.js';

export function createApp(options: { connectDatabasePerRequest?: boolean } = {}) {
  const config = getConfig();
  const app = express();
  app.disable('x-powered-by');
  if (config.NODE_ENV === 'production') app.set('trust proxy', 1);
  app.use(cors({ origin: config.CLIENT_ORIGIN, credentials: true }));
  app.use(express.json({ limit: '20kb' }));
  app.use(cookieParser());

  if (options.connectDatabasePerRequest) {
    app.use((_request, _response, next) => {
      void connectDatabase(config.MONGODB_URI).then(
        () => next(),
        () => next(new AppError(503, 'DATABASE_UNAVAILABLE', 'Database is temporarily unavailable')),
      );
    });
  }

  app.get('/api/health', (_request, response) => {
    response.status(200).json({ data: { status: 'ok' } });
  });
  app.use('/api/auth', authRouter);
  app.use('/api/leads', publicLeadRouter);
  app.use('/api/admin/leads', adminLeadRouter);
  app.use((_request, _response, next) =>
    next(new AppError(404, 'NOT_FOUND', 'Route was not found')),
  );
  app.use(errorHandler);
  return app;
}
