import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { getConfig } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export interface AuthenticatedRequest extends Request {
  userId?: string;
  userRole?: 'admin';
}

export async function requireAuth(
  request: AuthenticatedRequest,
  _response: Response,
  next: NextFunction,
) {
  try {
    const token = request.cookies?.session;
    if (!token) throw new AppError(401, 'UNAUTHENTICATED', 'Authentication is required');
    const config = getConfig();
    const payload = jwt.verify(token, config.JWT_SECRET);
    if (typeof payload === 'string' || payload.role !== 'admin' || !payload.sub) {
      throw new AppError(401, 'UNAUTHENTICATED', 'Authentication is required');
    }
    const user = await User.findById(payload.sub).select('_id role').lean();
    if (!user) throw new AppError(401, 'UNAUTHENTICATED', 'Authentication is required');
    request.userId = String(user._id);
    request.userRole = user.role;
    next();
  } catch (error) {
    if (error instanceof AppError) return next(error);
    return next(new AppError(401, 'UNAUTHENTICATED', 'Authentication is required'));
  }
}

export function requireAdmin(
  request: AuthenticatedRequest,
  _response: Response,
  next: NextFunction,
) {
  if (request.userRole !== 'admin')
    return next(new AppError(403, 'FORBIDDEN', 'Administrator access is required'));
  next();
}
