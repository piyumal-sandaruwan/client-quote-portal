import { api } from './api';
import type { Lead, LeadPage, LeadStatus } from '../types/api';
import type { QuoteInput } from '../schemas/forms';

interface Envelope<T> {
  data: T;
}

export async function submitQuote(input: QuoteInput) {
  const response = await api.post<Envelope<{ id: string; status: LeadStatus; createdAt: string }>>(
    '/leads',
    input,
  );
  return response.data.data;
}

export async function fetchLeads(
  params: {
    search?: string;
    status?: LeadStatus | '';
    projectType?: string;
    page?: number;
    limit?: number;
  },
  signal?: AbortSignal,
) {
  const response = await api.get<Envelope<LeadPage>>('/admin/leads', { params, signal });
  return response.data.data;
}

export async function fetchLead(id: string, signal?: AbortSignal) {
  const response = await api.get<Envelope<Lead>>(`/admin/leads/${id}`, { signal });
  return response.data.data;
}

export async function changeLeadStatus(id: string, status: LeadStatus) {
  const response = await api.patch<Envelope<Lead>>(`/admin/leads/${id}/status`, { status });
  return response.data.data;
}

export async function saveLeadNotes(id: string, internalNotes: string) {
  const response = await api.patch<Envelope<Lead>>(`/admin/leads/${id}/notes`, { internalNotes });
  return response.data.data;
}
