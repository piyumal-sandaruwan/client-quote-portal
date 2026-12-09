import { Schema, model, type InferSchemaType } from 'mongoose';

export const leadStatuses = ['new', 'in_review', 'quoted', 'closed'] as const;
export const projectTypes = [
  'Business Website',
  'E-Commerce',
  'Portfolio',
  'Custom Web App',
] as const;

const leadSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      index: true,
    },
    phone: { type: String, trim: true, maxlength: 40 },
    company: { type: String, trim: true, maxlength: 160 },
    projectType: { type: String, enum: projectTypes, required: true },
    estimatedBudget: {
      amount: { type: Number, required: true, min: 0.01 },
      currency: { type: String, enum: ['LKR', 'USD'], required: true },
    },
    projectDescription: { type: String, required: true, trim: true, maxlength: 5000 },
    status: { type: String, enum: leadStatuses, default: 'new', required: true, index: true },
    internalNotes: { type: String, default: '', maxlength: 10000, select: false },
  },
  { timestamps: true },
);

leadSchema.index({ createdAt: -1 });
leadSchema.index({ name: 'text', email: 'text', company: 'text', projectType: 'text' });

export type LeadDocument = InferSchemaType<typeof leadSchema>;
export const Lead = model('Lead', leadSchema);
