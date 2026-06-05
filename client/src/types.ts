export const LEAD_STATUSES = ['new', 'contacted', 'qualified', 'converted', 'lost'] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_SOURCES = [
  'Website',
  'Referral',
  'Social Media',
  'Email Campaign',
  'Cold Call',
  'Event',
  'Advertisement',
] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export interface Activity {
  _id?: string;
  type: 'created' | 'updated' | 'status_changed' | 'note' | 'contacted';
  message: string;
  at: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: LeadStatus;
  source: LeadSource;
  notes: string;
  value: number;
  activities: Activity[];
  createdAt: string;
  updatedAt: string;
}

export interface LeadListResponse {
  data: Lead[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface LeadInput {
  name: string;
  email: string;
  phone: string;
  company: string;
  status: LeadStatus;
  source: LeadSource;
  notes?: string;
  value?: number;
  createdAt?: string;
}

export interface Stats {
  totals: {
    total: number;
    new: number;
    contacted: number;
    qualified: number;
    converted: number;
    lost: number;
  };
  conversionRate: number;
  statusDistribution: { status: LeadStatus; count: number }[];
  monthlyGrowth: { month: string; leads: number; converted: number }[];
  topSources: { source: string; count: number; value: number }[];
  revenue: { won: number; pipeline: number; avgDealSize: number; forecast: number };
}

export interface LeadQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: LeadStatus | '';
  sort?: string;
  order?: 'asc' | 'desc';
}
