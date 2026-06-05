import {
  DollarSign,
  TrendingUp,
  Target,
  Wallet,
  PieChart,
  BarChart3,
  Activity,
  Trophy,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard, StatCardSkeleton } from '@/components/dashboard/StatCard';
import { MonthlyGrowthChart } from '@/components/charts/MonthlyGrowthChart';
import { StatusDistributionChart } from '@/components/charts/StatusDistributionChart';
import { SourcesChart } from '@/components/charts/SourcesChart';
import { ConversionChart } from '@/components/charts/ConversionChart';
import { PageHeader } from '@/components/common/PageHeader';
import { useStats } from '@/hooks/useStats';
import { formatCurrency } from '@/lib/utils';

export default function StatisticsPage() {
  const { data: stats, isLoading } = useStats();

  const topSource = stats?.topSources[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Statistics & Analytics"
        description="Deep insights into your lead performance and revenue."
      />

      {/* KPI strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading || !stats ? (
          Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard
              label="Conversion Rate"
              value={`${stats.conversionRate}%`}
              icon={Target}
              iconClassName="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              trend={3.8}
              hint="vs last month"
            />
            <StatCard
              label="Closed Revenue"
              value={formatCurrency(stats.revenue.won)}
              icon={DollarSign}
              iconClassName="bg-blue-500/10 text-blue-600 dark:text-blue-400"
              trend={9.1}
              hint="vs last month"
            />
            <StatCard
              label="Open Pipeline"
              value={formatCurrency(stats.revenue.pipeline)}
              icon={Wallet}
              iconClassName="bg-amber-500/10 text-amber-600 dark:text-amber-400"
              trend={4.5}
              hint="vs last month"
            />
            <StatCard
              label="Avg. Deal Size"
              value={formatCurrency(stats.revenue.avgDealSize)}
              icon={TrendingUp}
              iconClassName="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
              trend={2.2}
              hint="vs last month"
            />
          </>
        )}
      </div>

      {/* Conversion analytics + status distribution */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="h-4 w-4 text-primary" /> Lead conversion analytics
            </CardTitle>
            <CardDescription>Leads vs. conversions with monthly conversion rate.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading || !stats ? (
              <Skeleton className="h-[300px] w-full" />
            ) : (
              <ConversionChart data={stats.monthlyGrowth} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <PieChart className="h-4 w-4 text-primary" /> Status distribution
            </CardTitle>
            <CardDescription>Breakdown by stage</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading || !stats ? (
              <Skeleton className="h-[300px] w-full" />
            ) : (
              <StatusDistributionChart data={stats.statusDistribution} />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Monthly growth + sources */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4 text-primary" /> Monthly lead growth
            </CardTitle>
            <CardDescription>New and converted leads over time.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading || !stats ? (
              <Skeleton className="h-[300px] w-full" />
            ) : (
              <MonthlyGrowthChart data={stats.monthlyGrowth} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="h-4 w-4 text-primary" /> Top performing sources
            </CardTitle>
            <CardDescription>Where your leads come from.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading || !stats ? (
              <Skeleton className="h-[300px] w-full" />
            ) : (
              <SourcesChart data={stats.topSources} />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Revenue estimation widgets */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Trophy className="h-4 w-4 text-primary" /> Revenue estimation
          </CardTitle>
          <CardDescription>Projected revenue based on your current pipeline.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading || !stats ? (
            <Skeleton className="h-28 w-full" />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl bg-gradient-to-br from-primary to-blue-700 p-5 text-primary-foreground">
                <p className="text-sm text-primary-foreground/80">Closed (won)</p>
                <p className="mt-1 text-2xl font-bold">{formatCurrency(stats.revenue.won)}</p>
              </div>
              <div className="rounded-xl border p-5">
                <p className="text-sm text-muted-foreground">Weighted forecast</p>
                <p className="mt-1 text-2xl font-bold">{formatCurrency(stats.revenue.forecast)}</p>
              </div>
              <div className="rounded-xl border p-5">
                <p className="text-sm text-muted-foreground">Open pipeline</p>
                <p className="mt-1 text-2xl font-bold">{formatCurrency(stats.revenue.pipeline)}</p>
              </div>
              <div className="rounded-xl border p-5">
                <p className="text-sm text-muted-foreground">Top source</p>
                <p className="mt-1 text-2xl font-bold">{topSource?.source ?? '—'}</p>
                <p className="text-xs text-muted-foreground">
                  {topSource ? `${topSource.count} leads · ${formatCurrency(topSource.value)}` : ''}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
