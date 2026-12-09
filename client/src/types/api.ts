export type LeadStatus = 'new' | 'in_review' | 'quoted' | 'closed';
export type ProjectType = 'Business Website' | 'E-Commerce' | 'Portfolio' | 'Custom Web App';
export type BudgetCurrency = 'LKR' | 'USD';

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  projectType: ProjectType;
  estimatedBudget: { amount: number; currency: BudgetCurrency };
  projectDescription: string;
  status: LeadStatus;
  internalNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface AdminUser {
  id: string;
  email: string;
  createdAt: string;
}

export interface LeadPage {
  items: Lead[];
  pagination: { page: number; limit: number; total: number; pages: number };
}

export const leadStatuses: LeadStatus[] = ['new', 'in_review', 'quoted', 'closed'];
export const leadStatusLabels: Record<LeadStatus, string> = {
  new: 'New',
  in_review: 'In Review',
  quoted: 'Quoted',
  closed: 'Closed',
};
export const projectTypes: ProjectType[] = [
  'Business Website',
  'E-Commerce',
  'Portfolio',
  'Custom Web App',
];
