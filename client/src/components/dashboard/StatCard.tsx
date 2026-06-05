import type { LucideIcon } from 'lucide-react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  iconClassName?: string;
  trend?: number;
  hint?: string;
}

export function StatCard({ label, value, icon: Icon, iconClassName, trend, hint }: StatCardProps) {
  const positive = (trend ?? 0) >= 0;
  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-md">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold tracking-tight md:text-3xl">{value}</p>
          </div>
          <div className={cn('flex h-11 w-11 items-center justify-center rounded-xl', iconClassName)}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
        {(trend !== undefined || hint) && (
          <div className="mt-3 flex items-center gap-1.5 text-xs">
            {trend !== undefined && (
              <span
                className={cn(
                  'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold',
                  positive ? 'bg-success/15 text-success' : 'bg-destructive/15 text-destructive',
                )}
              >
                {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                {Math.abs(trend)}%
              </span>
            )}
            {hint && <span className="text-muted-foreground">{hint}</span>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function StatCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-16" />
          </div>
          <Skeleton className="h-11 w-11 rounded-xl" />
        </div>
        <Skeleton className="mt-3 h-4 w-32" />
      </CardContent>
    </Card>
  );
}
