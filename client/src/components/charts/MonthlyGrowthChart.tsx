import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Stats } from '@/types';
import { ChartTooltip } from './ChartTooltip';

export function MonthlyGrowthChart({ data }: { data: Stats['monthlyGrowth'] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="leadsGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="convertedGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} className="text-xs" dy={8} />
        <YAxis tickLine={false} axisLine={false} className="text-xs" allowDecimals={false} width={36} />
        <Tooltip content={<ChartTooltip />} />
        <Area
          type="monotone"
          dataKey="leads"
          name="New Leads"
          stroke="#3b82f6"
          strokeWidth={2.5}
          fill="url(#leadsGradient)"
        />
        <Area
          type="monotone"
          dataKey="converted"
          name="Converted"
          stroke="#10b981"
          strokeWidth={2.5}
          fill="url(#convertedGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
