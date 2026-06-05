import { Router, type Request, type Response } from 'express';
import mongoose from 'mongoose';
import { Lead, LEAD_STATUSES, type LeadStatus } from '../models/Lead.js';
import { leadCreateSchema, leadUpdateSchema } from '../validation.js';

export const leadsRouter = Router();

const SORTABLE_FIELDS = ['name', 'email', 'company', 'status', 'value', 'createdAt', 'updatedAt'];

function buildSearchFilter(q?: string): Record<string, unknown> {
  if (!q) return {};
  const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  return { $or: [{ name: regex }, { email: regex }, { company: regex }] };
}

function isValidId(id: string): boolean {
  return mongoose.isValidObjectId(id);
}

/** GET /api/leads/search?q=...  — dedicated search endpoint. */
leadsRouter.get('/search', async (req: Request, res: Response) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const limit = Math.min(Number(req.query.limit) || 20, 100);
  const leads = await Lead.find(buildSearchFilter(q)).limit(limit).sort({ createdAt: -1 });
  res.json({ data: leads, total: leads.length });
});

/** GET /api/leads — list with search, status filter, sorting, pagination. */
leadsRouter.get('/', async (req: Request, res: Response) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const status = typeof req.query.status === 'string' ? req.query.status : '';
  const sortField = SORTABLE_FIELDS.includes(String(req.query.sort))
    ? String(req.query.sort)
    : 'createdAt';
  const order = req.query.order === 'asc' ? 1 : -1;

  const filter: Record<string, unknown> = { ...buildSearchFilter(search) };
  if (status && (LEAD_STATUSES as readonly string[]).includes(status)) {
    filter.status = status as LeadStatus;
  }

  const [data, total] = await Promise.all([
    Lead.find(filter)
      .sort({ [sortField]: order })
      .skip((page - 1) * limit)
      .limit(limit),
    Lead.countDocuments(filter),
  ]);

  res.json({
    data,
    total,
    page,
    limit,
    totalPages: Math.max(Math.ceil(total / limit), 1),
  });
});

/** GET /api/leads/:id */
leadsRouter.get('/:id', async (req: Request, res: Response) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ error: 'Invalid lead id' });
  const lead = await Lead.findById(req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  res.json(lead);
});

/** POST /api/leads */
leadsRouter.post('/', async (req: Request, res: Response) => {
  const parsed = leadCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(422).json({ error: 'Validation failed', details: parsed.error.flatten() });
  }
  const { createdAt, ...rest } = parsed.data;
  const lead = await Lead.create({
    ...rest,
    ...(createdAt ? { createdAt } : {}),
    activities: [{ type: 'created', message: 'Lead created in the system', at: new Date() }],
  });
  res.status(201).json(lead);
});

/** PUT /api/leads/:id */
leadsRouter.put('/:id', async (req: Request, res: Response) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ error: 'Invalid lead id' });
  const parsed = leadUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(422).json({ error: 'Validation failed', details: parsed.error.flatten() });
  }

  const lead = await Lead.findById(req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });

  const prevStatus = lead.status;
  Object.assign(lead, parsed.data);

  if (parsed.data.status && parsed.data.status !== prevStatus) {
    lead.activities.push({
      type: 'status_changed',
      message: `Status changed from "${prevStatus}" to "${parsed.data.status}"`,
      at: new Date(),
    });
  } else {
    lead.activities.push({ type: 'updated', message: 'Lead details updated', at: new Date() });
  }

  await lead.save();
  res.json(lead);
});

/** DELETE /api/leads/:id */
leadsRouter.delete('/:id', async (req: Request, res: Response) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ error: 'Invalid lead id' });
  const lead = await Lead.findByIdAndDelete(req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  res.json({ success: true, id: req.params.id });
});
