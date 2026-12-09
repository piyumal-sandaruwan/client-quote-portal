import { z } from 'zod';
import { projectTypes } from '../types/api';

const projectType = z.enum(projectTypes, { error: 'Choose a valid project type' });
const budgetCurrency = z.enum(['LKR', 'USD'], { error: 'Choose LKR or USD' });

export const quoteSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Enter your name')
    .max(120, 'Name must be 120 characters or fewer'),
  email: z.string().trim().email('Enter a valid email address').max(254),
  phone: z.string().trim().max(40, 'Phone number must be 40 characters or fewer').optional(),
  company: z.string().trim().max(160, 'Company must be 160 characters or fewer').optional(),
  projectType: z.string().pipe(projectType),
  estimatedBudget: z.object({
    amount: z.coerce
      .number({ error: 'Enter a valid budget amount' })
      .positive('Enter a budget greater than zero')
      .finite(),
    currency: budgetCurrency,
  }),
  projectDescription: z
    .string()
    .trim()
    .min(10, 'Add a little more detail (at least 10 characters)')
    .max(5000),
});

export type QuoteInput = z.infer<typeof quoteSchema>;
export type QuoteFormInput = z.input<typeof quoteSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const notesSchema = z.object({
  internalNotes: z.string().max(10000, 'Notes must be 10,000 characters or fewer'),
});
export type NotesInput = z.infer<typeof notesSchema>;
