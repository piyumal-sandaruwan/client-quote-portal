import type { Request, Response } from 'express';
import { AppError } from '../../utils/AppError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { parseInput } from '../../utils/parseInput.js';
import {
  createLead,
  getLead,
  listLeads,
  updateLeadNotes,
  updateLeadStatus,
} from './lead.service.js';
import {
  leadIdSchema,
  listLeadsSchema,
  notesSchema,
  statusSchema,
  submitLeadSchema,
} from './lead.schemas.js';

export const submitPublicLead = asyncHandler(async (request: Request, response: Response) => {
  const input = parseInput(submitLeadSchema, request.body);
  const result = await createLead(input);
  response.status(201).json({ data: result });
});

export const listAdminLeads = asyncHandler(async (request: Request, response: Response) => {
  const filters = parseInput(listLeadsSchema, request.query);
  response.status(200).json({ data: await listLeads(filters) });
});

export const getAdminLead = asyncHandler(async (request: Request, response: Response) => {
  const { id } = parseInput(leadIdSchema, request.params);
  const lead = await getLead(id);
  if (!lead) throw new AppError(404, 'LEAD_NOT_FOUND', 'Lead was not found');
  response.status(200).json({ data: lead });
});

export const changeLeadStatus = asyncHandler(async (request: Request, response: Response) => {
  const { id } = parseInput(leadIdSchema, request.params);
  const { status } = parseInput(statusSchema, request.body);
  const lead = await updateLeadStatus(id, status);
  if (!lead) throw new AppError(404, 'LEAD_NOT_FOUND', 'Lead was not found');
  response.status(200).json({ data: lead });
});

export const changeLeadNotes = asyncHandler(async (request: Request, response: Response) => {
  const { id } = parseInput(leadIdSchema, request.params);
  const { internalNotes } = parseInput(notesSchema, request.body);
  const lead = await updateLeadNotes(id, internalNotes);
  if (!lead) throw new AppError(404, 'LEAD_NOT_FOUND', 'Lead was not found');
  response.status(200).json({ data: lead });
});
