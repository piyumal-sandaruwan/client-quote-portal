import { Router } from 'express';
import { requireAuth, requireAdmin } from '../../middleware/auth.js';
import { currentUser, login, logout, setupAdmin } from './auth.controller.js';

export const authRouter = Router();
authRouter.post('/setup', setupAdmin);
authRouter.post('/login', login);
authRouter.post('/logout', logout);
authRouter.get('/me', requireAuth, requireAdmin, currentUser);
