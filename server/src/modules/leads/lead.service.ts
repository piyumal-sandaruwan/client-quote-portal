import { Lead } from '../../models/Lead.js';
import type { ListLeadsInput, SubmitLeadInput } from './lead.schemas.js';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function createLead(input: SubmitLeadInput) {
  const lead = await Lead.create(input);
  return { id: String(lead._id), status: lead.status, createdAt: lead.createdAt };
}

export async function listLeads(filters: ListLeadsInput) {
  const query: Record<string, unknown> = {};
  if (filters.status) query.status = filters.status;
  if (filters.projectType) query.projectType = filters.projectType;
  if (filters.search) {
    const safe = new RegExp(escapeRegex(filters.search), 'i');
    query.$or = [{ name: safe }, { email: safe }];
  }
  if (filters.createdFrom || filters.createdTo) {
    query.createdAt = {
      ...(filters.createdFrom ? { $gte: filters.createdFrom } : {}),
      ...(filters.createdTo ? { $lte: filters.createdTo } : {}),
    };
  }

  const skip = (filters.page - 1) * filters.limit;
  const [items, total] = await Promise.all([
    Lead.find(query)
      .select('+internalNotes')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(filters.limit)
      .lean(),
    Lead.countDocuments(query),
  ]);
  return {
    items: items.map((lead) => ({ ...lead, id: String(lead._id), _id: undefined })),
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      pages: Math.ceil(total / filters.limit),
    },
  };
}

export async function getLead(id: string) {
  const lead = await Lead.findById(id).select('+internalNotes').lean();
  return lead ? { ...lead, id: String(lead._id), _id: undefined } : null;
}

export async function updateLeadStatus(id: string, status: string) {
  const lead = await Lead.findByIdAndUpdate(
    id,
    { $set: { status } },
    { new: true, runValidators: true },
  )
    .select('+internalNotes')
    .lean();
  return lead ? { ...lead, id: String(lead._id), _id: undefined } : null;
}

export async function updateLeadNotes(id: string, internalNotes: string) {
  const lead = await Lead.findByIdAndUpdate(
    id,
    { $set: { internalNotes } },
    { new: true, runValidators: true },
  )
    .select('+internalNotes')
    .lean();
  return lead ? { ...lead, id: String(lead._id), _id: undefined } : null;
}
