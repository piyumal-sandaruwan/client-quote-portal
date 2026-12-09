import { z } from 'zod';
import { leadStatuses, projectTypes } from '../../models/Lead.js';

const email = z
  .string()
  .trim()
  .email()
  .max(254)
  .transform((value) => value.toLowerCase());
export const submitLeadSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    email,
    phone: z.string().trim().max(40).optional(),
    company: z.string().trim().max(160).optional(),
    projectType: z.enum(projectTypes),
    estimatedBudget: z
      .object({
        amount: z.number().positive().finite(),
        currency: z.enum(['LKR', 'USD']),
      })
      .strict(),
    projectDescription: z.string().trim().min(10).max(5000),
  })
  .strict();

export const listLeadsSchema = z
  .object({
    search: z.string().trim().max(120).optional(),
    status: z.enum(leadStatuses).optional(),
    projectType: z.enum(projectTypes).optional(),
    createdFrom: z.coerce.date().optional(),
    createdTo: z.coerce.date().optional(),
    page: z.coerce.number().int().min(1).max(1_000_000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict()
  .superRefine((filters, context) => {
    if (filters.createdFrom && filters.createdTo && filters.createdFrom > filters.createdTo) {
      context.addIssue({
        code: 'custom',
        path: ['createdTo'],
        message: 'createdTo must be on or after createdFrom',
      });
    }
  });

export const leadIdSchema = z
  .object({ id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid lead id') })
  .strict();
export const statusSchema = z.object({ status: z.enum(leadStatuses) }).strict();
export const notesSchema = z.object({ internalNotes: z.string().trim().max(10000) }).strict();
export type SubmitLeadInput = z.infer<typeof submitLeadSchema>;
export type ListLeadsInput = z.infer<typeof listLeadsSchema>;
