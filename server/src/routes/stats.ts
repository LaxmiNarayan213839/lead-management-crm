import { Router, type Request, type Response } from 'express';
import { Lead, LEAD_STATUSES } from '../models/Lead.js';

export const statsRouter = Router();

function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function monthLabel(d: Date): string {
  return d.toLocaleString('en-US', { month: 'short', year: '2-digit' });
}

/** GET /api/stats — aggregated metrics for dashboard + statistics pages. */
statsRouter.get('/', async (_req: Request, res: Response) => {
  const leads = await Lead.find({}, 'status source value createdAt').lean();

  const byStatus: Record<string, number> = Object.fromEntries(
    LEAD_STATUSES.map((s) => [s, 0]),
  );
  for (const l of leads) byStatus[l.status as string] = (byStatus[l.status as string] ?? 0) + 1;

  const total = leads.length;
  const converted = byStatus.converted ?? 0;
  const conversionRate = total ? Math.round((converted / total) * 1000) / 10 : 0;

  // Monthly growth across the last 8 months.
  const months: { key: string; label: string }[] = [];
  const base = new Date();
  base.setDate(1);
  for (let i = 7; i >= 0; i--) {
    const d = new Date(base.getFullYear(), base.getMonth() - i, 1);
    months.push({ key: monthKey(d), label: monthLabel(d) });
  }
  const monthlyMap: Record<string, { leads: number; converted: number }> = {};
  for (const m of months) monthlyMap[m.key] = { leads: 0, converted: 0 };
  for (const l of leads) {
    const key = monthKey(new Date(l.createdAt as Date));
    if (monthlyMap[key]) {
      monthlyMap[key].leads += 1;
      if (l.status === 'converted') monthlyMap[key].converted += 1;
    }
  }
  const monthlyGrowth = months.map((m) => ({
    month: m.label,
    leads: monthlyMap[m.key].leads,
    converted: monthlyMap[m.key].converted,
  }));

  // Top sources by count + value.
  const sourceMap: Record<string, { count: number; value: number }> = {};
  for (const l of leads) {
    const s = (l.source as string) ?? 'Unknown';
    sourceMap[s] = sourceMap[s] ?? { count: 0, value: 0 };
    sourceMap[s].count += 1;
    sourceMap[s].value += (l.value as number) ?? 0;
  }
  const topSources = Object.entries(sourceMap)
    .map(([source, v]) => ({ source, count: v.count, value: v.value }))
    .sort((a, b) => b.count - a.count);

  // Revenue estimation.
  const wonRevenue = leads
    .filter((l) => l.status === 'converted')
    .reduce((sum, l) => sum + ((l.value as number) ?? 0), 0);
  const pipelineValue = leads
    .filter((l) => l.status === 'qualified' || l.status === 'contacted')
    .reduce((sum, l) => sum + ((l.value as number) ?? 0), 0);
  const avgDealSize = converted ? Math.round(wonRevenue / converted) : 0;

  const statusDistribution = LEAD_STATUSES.map((s) => ({
    status: s,
    count: byStatus[s] ?? 0,
  }));

  res.json({
    totals: {
      total,
      new: byStatus.new ?? 0,
      contacted: byStatus.contacted ?? 0,
      qualified: byStatus.qualified ?? 0,
      converted,
      lost: byStatus.lost ?? 0,
    },
    conversionRate,
    statusDistribution,
    monthlyGrowth,
    topSources,
    revenue: {
      won: wonRevenue,
      pipeline: pipelineValue,
      avgDealSize,
      forecast: wonRevenue + Math.round(pipelineValue * 0.3),
    },
  });
});
