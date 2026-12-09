import { Router } from 'express';
import { requireAdmin, requireAuth } from '../../middleware/auth.js';
import {
  changeLeadNotes,
  changeLeadStatus,
  getAdminLead,
  listAdminLeads,
  submitPublicLead,
} from './lead.controller.js';

export const publicLeadRouter = Router();
publicLeadRouter.post('/', submitPublicLead);

export const adminLeadRouter = Router();
adminLeadRouter.use(requireAuth, requireAdmin);
adminLeadRouter.get('/', listAdminLeads);
adminLeadRouter.get('/:id', getAdminLead);
adminLeadRouter.patch('/:id/status', changeLeadStatus);
adminLeadRouter.patch('/:id/notes', changeLeadNotes);
