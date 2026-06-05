import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { StatusBadge } from '@/components/leads/StatusBadge';
import { useLeads } from '@/hooks/useLeads';
import { formatCurrency, formatDate, getInitials } from '@/lib/utils';

export function RecentLeadsTable() {
  const { data, isLoading } = useLeads({ page: 1, limit: 6, sort: 'createdAt', order: 'desc' });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead className="hidden sm:table-cell">Company</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="hidden md:table-cell">Value</TableHead>
          <TableHead className="hidden lg:table-cell">Created</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data?.data.map((lead) => (
          <TableRow key={lead.id}>
            <TableCell>
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8 text-xs">
                  <AvatarFallback>{getInitials(lead.name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate font-medium">{lead.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{lead.email}</p>
                </div>
              </div>
            </TableCell>
            <TableCell className="hidden sm:table-cell text-muted-foreground">{lead.company}</TableCell>
            <TableCell>
              <StatusBadge status={lead.status} />
            </TableCell>
            <TableCell className="hidden md:table-cell font-medium">
              {formatCurrency(lead.value)}
            </TableCell>
            <TableCell className="hidden lg:table-cell text-muted-foreground">
              {formatDate(lead.createdAt)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
