import type { LeadStatus } from '@/types';
import type { BadgeProps } from '@/components/ui/badge';

export const STATUS_META: Record<
  LeadStatus,
  { label: string; badge: BadgeProps['variant']; dot: string; chart: string }
> = {
  new: { label: 'New', badge: 'secondary', dot: 'bg-slate-400', chart: '#94a3b8' },
  contacted: { label: 'Contacted', badge: 'default', dot: 'bg-blue-500', chart: '#3b82f6' },
  qualified: { label: 'Qualified', badge: 'warning', dot: 'bg-amber-500', chart: '#f59e0b' },
  converted: { label: 'Converted', badge: 'success', dot: 'bg-emerald-500', chart: '#10b981' },
  lost: { label: 'Lost', badge: 'destructive', dot: 'bg-rose-500', chart: '#f43f5e' },
};

export const CHART_COLORS = ['#3b82f6', '#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#06b6d4'];
