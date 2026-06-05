import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  UserPlus,
  CheckCircle2,
  Trophy,
  XCircle,
  Plus,
  ArrowRight,
  TrendingUp,
  PieChart,
  DollarSign,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard, StatCardSkeleton } from '@/components/dashboard/StatCard';
import { ConversionChart } from '@/components/charts/ConversionChart';
import { StatusDistributionChart } from '@/components/charts/StatusDistributionChart';
import { RecentLeadsTable } from '@/components/dashboard/RecentLeadsTable';
import { LeadFormDialog } from '@/components/leads/LeadFormDialog';
import { useStats } from '@/hooks/useStats';
import { formatCurrency } from '@/lib/utils';
import { PageHeader } from '@/components/common/PageHeader';

export default function DashboardPage() {
  const { data: stats, isLoading } = useStats();
  const [addOpen, setAddOpen] = useState(false);
  const navigate = useNavigate();

  const cards = stats
    ? [
        {
          label: 'Total Leads',
          value: stats.totals.total,
          icon: Users,
          iconClassName: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
          trend: 12.5,
          hint: 'vs last month',
        },
        {
          label: 'New Leads',
          value: stats.totals.new,
          icon: UserPlus,
          iconClassName: 'bg-slate-500/10 text-slate-600 dark:text-slate-300',
          trend: 8.2,
          hint: 'vs last month',
        },
        {
          label: 'Qualified',
          value: stats.totals.qualified,
          icon: CheckCircle2,
          iconClassName: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
          trend: 5.1,
          hint: 'vs last month',
        },
        {
          label: 'Converted',
          value: stats.totals.converted,
          icon: Trophy,
          iconClassName: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
          trend: 3.8,
          hint: 'vs last month',
        },
        {
          label: 'Lost',
          value: stats.totals.lost,
          icon: XCircle,
          iconClassName: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
          trend: -2.4,
          hint: 'vs last month',
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Welcome back, Alex 👋"
        description="Here's what's happening with your leads today."
        actions={
          <>
            <Button variant="outline" onClick={() => navigate('/statistics')}>
              <TrendingUp className="h-4 w-4" /> View analytics
            </Button>
            <Button onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" /> Add Lead
            </Button>
          </>
        }
      />

      {/* Overview cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {isLoading
          ? Array.from({ length: 5 }).map((_, i) => <StatCardSkeleton key={i} />)
          : cards.map((c) => <StatCard key={c.label} {...c} />)}
      </div>

      {/* Revenue + conversion rate strip */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-4 w-4 text-primary" /> Lead conversion & growth
              </CardTitle>
              <CardDescription>New leads, conversions, and rate over the last 8 months.</CardDescription>
            </div>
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
              <DollarSign className="h-4 w-4 text-primary" /> Revenue
            </CardTitle>
            <CardDescription>Estimated pipeline value</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading || !stats ? (
              <>
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </>
            ) : (
              <>
                <div className="rounded-xl bg-gradient-to-br from-primary to-blue-700 p-4 text-primary-foreground">
                  <p className="text-sm text-primary-foreground/80">Closed revenue</p>
                  <p className="text-2xl font-bold">{formatCurrency(stats.revenue.won)}</p>
                </div>
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <span className="text-sm text-muted-foreground">Open pipeline</span>
                  <span className="font-semibold">{formatCurrency(stats.revenue.pipeline)}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <span className="text-sm text-muted-foreground">Avg. deal size</span>
                  <span className="font-semibold">{formatCurrency(stats.revenue.avgDealSize)}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <span className="text-sm text-muted-foreground">Conversion rate</span>
                  <span className="font-semibold text-success">{stats.conversionRate}%</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Status distribution + recent leads */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <PieChart className="h-4 w-4 text-primary" /> Status distribution
            </CardTitle>
            <CardDescription>Leads by current stage</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading || !stats ? (
              <Skeleton className="h-[300px] w-full" />
            ) : (
              <StatusDistributionChart data={stats.statusDistribution} />
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-base">Recent leads</CardTitle>
              <CardDescription>Your latest additions to the pipeline.</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/leads')}>
              View all <ArrowRight className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <RecentLeadsTable />
          </CardContent>
        </Card>
      </div>

      <LeadFormDialog open={addOpen} onOpenChange={setAddOpen} />
    </div>
  );
}
