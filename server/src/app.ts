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
  // Vercel invokes the Express function for static fallbacks as well. Resolve
  // production configuration lazily so the public shell and health check can
  // still respond when the database is not configured yet.
  const app = express();
  app.disable('x-powered-by');
  const nodeEnv = process.env.NODE_ENV ?? 'development';
  if (nodeEnv === 'production') app.set('trust proxy', 1);
  app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173', credentials: true }));
  app.use(express.json({ limit: '20kb' }));
  app.use(cookieParser());

  app.get('/api/health', (_request, response) => {
    response.status(200).json({ data: { status: 'ok' } });
  });
  app.get('/', (_request, response) => response.redirect(302, '/index.html'));
  if (options.connectDatabasePerRequest) {
    // Connect only for API endpoints that read or write database data. Let
    // Vercel's static frontend assets and SPA fallback pass through normally.
    app.use('/api', (_request, _response, next) => {
      let config;
      try {
        config = getConfig();
      } catch {
        next(new AppError(503, 'SERVER_CONFIGURATION_ERROR', 'Server configuration is incomplete'));
        return;
      }
      void connectDatabase(config.MONGODB_URI).then(
        () => next(),
        () => next(new AppError(503, 'DATABASE_UNAVAILABLE', 'Database is temporarily unavailable')),
      );
    });
  }
  app.use('/api/auth', authRouter);
  app.use('/api/leads', publicLeadRouter);
  app.use('/api/admin/leads', adminLeadRouter);
  app.use((_request, _response, next) =>
    next(new AppError(404, 'NOT_FOUND', 'Route was not found')),
  );
  app.use(errorHandler);
  return app;
}
