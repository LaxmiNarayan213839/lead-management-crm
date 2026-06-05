import { z } from 'zod';
import { LEAD_SOURCES, LEAD_STATUSES } from './models/Lead.js';

export const leadCreateSchema = z.object({
  name: z.string().min(1, 'Name is required').max(120),
  email: z.string().email('A valid email is required'),
  phone: z.string().min(3, 'Phone number is required').max(40),
  company: z.string().min(1, 'Company name is required').max(120),
  status: z.enum(LEAD_STATUSES).default('new'),
  source: z.enum(LEAD_SOURCES).default('Website'),
  notes: z.string().max(2000).optional().default(''),
  value: z.number().min(0).optional().default(0),
  createdAt: z.coerce.date().optional(),
});

export const leadUpdateSchema = leadCreateSchema.partial();

export type LeadCreateInput = z.infer<typeof leadCreateSchema>;
export type LeadUpdateInput = z.infer<typeof leadUpdateSchema>;
