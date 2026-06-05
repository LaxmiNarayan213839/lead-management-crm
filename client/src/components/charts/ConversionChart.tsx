import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Stats } from '@/types';
import { ChartTooltip } from './ChartTooltip';

export function ConversionChart({ data }: { data: Stats['monthlyGrowth'] }) {
  const chartData = data.map((d) => ({
    month: d.month,
    leads: d.leads,
    converted: d.converted,
    rate: d.leads ? Math.round((d.converted / d.leads) * 100) : 0,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <ComposedChart data={chartData} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} className="text-xs" dy={8} />
        <YAxis tickLine={false} axisLine={false} className="text-xs" allowDecimals={false} width={36} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: 'hsl(var(--muted))', opacity: 0.4 }} />
        <Bar dataKey="leads" name="New Leads" fill="#bfdbfe" radius={[6, 6, 0, 0]} barSize={22} />
        <Bar dataKey="converted" name="Converted" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={22} />
        <Line
          type="monotone"
          dataKey="rate"
          name="Conversion %"
          stroke="#10b981"
          strokeWidth={2.5}
          dot={{ r: 3 }}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
