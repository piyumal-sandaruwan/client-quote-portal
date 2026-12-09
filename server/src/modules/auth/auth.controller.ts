import { timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import type { Request, Response } from 'express';
import { getConfig } from '../../config/env.js';
import { AdminSetup } from '../../models/AdminSetup.js';
import { User } from '../../models/User.js';
import { AppError } from '../../utils/AppError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { parseInput } from '../../utils/parseInput.js';

const emailSchema = z
  .string()
  .trim()
  .email()
  .max(254)
  .transform((value) => value.toLowerCase());
const passwordSchema = z
  .string()
  .min(12)
  .max(128)
  .refine(
    (value) => Buffer.byteLength(value, 'utf8') <= 72,
    'Password must be at most 72 UTF-8 bytes',
  );
const setupSchema = z.object({ email: emailSchema, password: passwordSchema }).strict();
const loginSchema = z.object({ email: emailSchema, password: passwordSchema }).strict();
const setupHeaderSchema = z.string().min(24);
const cookieName = 'session';
const cookieMaxAge = 8 * 60 * 60 * 1000;

function issueCookie(response: Response, userId: string) {
  const config = getConfig();
  const token = jwt.sign({ role: 'admin' }, config.JWT_SECRET, {
    subject: userId,
    expiresIn: '8h',
  });
  response.cookie(cookieName, token, {
    httpOnly: true,
    secure: config.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: cookieMaxAge,
  });
}

function publicUser(user: { _id: unknown; email: string; createdAt?: Date }) {
  return { id: String(user._id), email: user.email, createdAt: user.createdAt };
}

export const setupAdmin = asyncHandler(async (request: Request, response: Response) => {
  const config = getConfig();
  const suppliedKey = parseInput(setupHeaderSchema, request.get('x-admin-setup-key'));
  const expected = Buffer.from(config.ADMIN_SETUP_KEY);
  const supplied = Buffer.from(suppliedKey);
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) {
    throw new AppError(403, 'FORBIDDEN', 'Invalid admin setup key');
  }
  const input = parseInput(setupSchema, request.body);
  if (await User.exists({ role: 'admin' })) {
    throw new AppError(409, 'SETUP_COMPLETED', 'Administrator setup has already been completed');
  }

  try {
    await AdminSetup.create({ _id: 'admin-bootstrap', completedAt: new Date() });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      throw new AppError(409, 'SETUP_COMPLETED', 'Administrator setup has already been completed');
    }
    throw error;
  }

  try {
    const user = await User.create({
      email: input.email,
      passwordHash: await bcrypt.hash(input.password, 12),
      role: 'admin',
    });
    issueCookie(response, String(user._id));
    response.status(201).json({ data: { user: publicUser(user) } });
  } catch (error) {
    await AdminSetup.deleteOne({ _id: 'admin-bootstrap' });
    throw error;
  }
});

export const login = asyncHandler(async (request: Request, response: Response) => {
  const input = parseInput(loginSchema, request.body);
  const user = await User.findOne({ email: input.email }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect');
  }
  issueCookie(response, String(user._id));
  response.status(200).json({ data: { user: publicUser(user) } });
});

export const logout = asyncHandler(async (_request: Request, response: Response) => {
  const config = getConfig();
  response.clearCookie(cookieName, {
    httpOnly: true,
    secure: config.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });
  response.status(200).json({ data: { message: 'Logged out' } });
});

export const currentUser = asyncHandler(async (request: Request, response: Response) => {
  const userId = (request as Request & { userId?: string }).userId;
  const user = await User.findById(userId).select('_id email createdAt').lean();
  if (!user) throw new AppError(401, 'UNAUTHENTICATED', 'Authentication is required');
  response.status(200).json({ data: { user: publicUser(user) } });
});
