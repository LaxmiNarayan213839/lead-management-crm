import { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  MoreHorizontal,
  Eye,
  Pencil,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { StatusBadge } from '@/components/leads/StatusBadge';
import { Pagination } from '@/components/leads/Pagination';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { LeadFormDialog } from '@/components/leads/LeadFormDialog';
import { LeadDetailsDialog } from '@/components/leads/LeadDetailsDialog';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useLeads, useDeleteLead } from '@/hooks/useLeads';
import { useDebounce } from '@/hooks/useDebounce';
import { formatCurrency, formatDate, getInitials } from '@/lib/utils';
import { getErrorMessage } from '@/lib/api';
import { LEAD_STATUSES, type Lead, type LeadStatus } from '@/types';
import { STATUS_META } from '@/constants';
import { useToast } from '@/hooks/use-toast';

type SortField = 'name' | 'company' | 'value' | 'createdAt' | 'status';

export default function LeadsPage() {
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [status, setStatus] = useState<LeadStatus | 'all'>('all');
  const [sort, setSort] = useState<SortField>('createdAt');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const limit = 8;

  const [formOpen, setFormOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);

  const deleteLead = useDeleteLead();

  const query = useMemo(
    () => ({
      page,
      limit,
      search: debouncedSearch,
      status: status === 'all' ? ('' as const) : status,
      sort,
      order,
    }),
    [page, debouncedSearch, status, sort, order],
  );

  const { data, isLoading, isFetching } = useLeads(query);
  const leads = data?.data ?? [];
  const hasFilters = !!debouncedSearch || status !== 'all';

  const toggleSort = (field: SortField) => {
    if (sort === field) {
      setOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    } else {
      setSort(field);
      setOrder('asc');
    }
    setPage(1);
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sort !== field) return <ArrowUpDown className="h-3.5 w-3.5 opacity-50" />;
    return order === 'asc' ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />;
  };

  const openAdd = () => {
    setEditingLead(null);
    setFormOpen(true);
  };
  const openEdit = (lead: Lead) => {
    setDetailsOpen(false);
    setEditingLead(lead);
    setFormOpen(true);
  };
  const openDetails = (lead: Lead) => {
    setDetailsId(lead.id);
    setDetailsOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteLead.mutateAsync(deleteTarget.id);
      toast({ variant: 'success', title: 'Lead deleted', description: `${deleteTarget.name} was removed.` });
      setDeleteTarget(null);
    } catch (err) {
      toast({ variant: 'destructive', title: 'Delete failed', description: getErrorMessage(err) });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lead Management"
        description="Search, filter, and manage all of your leads in one place."
        actions={
          <Button onClick={openAdd}>
            <Plus className="h-4 w-4" /> Add Lead
          </Button>
        }
      />

      <Card>
        {/* Toolbar */}
        <div className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name, email, or company…"
              className="pl-9"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Select
              value={status}
              onValueChange={(v) => {
                setStatus(v as LeadStatus | 'all');
                setPage(1);
              }}
            >
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {LEAD_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {STATUS_META[s].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={`${sort}:${order}`}
              onValueChange={(v) => {
                const [f, o] = v.split(':') as [SortField, 'asc' | 'desc'];
                setSort(f);
                setOrder(o);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-[170px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="createdAt:desc">Newest first</SelectItem>
                <SelectItem value="createdAt:asc">Oldest first</SelectItem>
                <SelectItem value="name:asc">Name (A–Z)</SelectItem>
                <SelectItem value="name:desc">Name (Z–A)</SelectItem>
                <SelectItem value="value:desc">Value (high–low)</SelectItem>
                <SelectItem value="value:asc">Value (low–high)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Table */}
        <div className={isFetching ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
          {isLoading ? (
            <div className="space-y-3 p-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : leads.length === 0 ? (
            <EmptyState
              icon={Users}
              title={hasFilters ? 'No leads match your filters' : 'No leads yet'}
              description={
                hasFilters
                  ? 'Try adjusting your search or filters to find what you are looking for.'
                  : 'Get started by adding your first lead to the pipeline.'
              }
              action={
                hasFilters ? (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearch('');
                      setStatus('all');
                    }}
                  >
                    Clear filters
                  </Button>
                ) : (
                  <Button onClick={openAdd}>
                    <Plus className="h-4 w-4" /> Add Lead
                  </Button>
                )
              }
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <button className="flex items-center gap-1.5" onClick={() => toggleSort('name')}>
                      Name <SortIcon field="name" />
                    </button>
                  </TableHead>
                  <TableHead className="hidden md:table-cell">
                    <button className="flex items-center gap-1.5" onClick={() => toggleSort('company')}>
                      Company <SortIcon field="company" />
                    </button>
                  </TableHead>
                  <TableHead className="hidden lg:table-cell">Phone</TableHead>
                  <TableHead>
                    <button className="flex items-center gap-1.5" onClick={() => toggleSort('status')}>
                      Status <SortIcon field="status" />
                    </button>
                  </TableHead>
                  <TableHead className="hidden sm:table-cell">
                    <button className="flex items-center gap-1.5" onClick={() => toggleSort('value')}>
                      Value <SortIcon field="value" />
                    </button>
                  </TableHead>
                  <TableHead className="hidden xl:table-cell">
                    <button className="flex items-center gap-1.5" onClick={() => toggleSort('createdAt')}>
                      Created <SortIcon field="createdAt" />
                    </button>
                  </TableHead>
                  <TableHead className="w-12 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leads.map((lead) => (
                  <TableRow
                    key={lead.id}
                    className="cursor-pointer"
                    onClick={() => openDetails(lead)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9 text-xs">
                          <AvatarFallback>{getInitials(lead.name)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{lead.name}</p>
                          <p className="truncate text-xs text-muted-foreground">{lead.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">
                      {lead.company}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-muted-foreground">
                      {lead.phone}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={lead.status} />
                    </TableCell>
                    <TableCell className="hidden sm:table-cell font-medium">
                      {formatCurrency(lead.value)}
                    </TableCell>
                    <TableCell className="hidden xl:table-cell text-muted-foreground">
                      {formatDate(lead.createdAt)}
                    </TableCell>
                    <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Row actions">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openDetails(lead)}>
                            <Eye className="h-4 w-4" /> View details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openEdit(lead)}>
                            <Pencil className="h-4 w-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => setDeleteTarget(lead)}
                          >
                            <Trash2 className="h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>

        {data && data.total > 0 && (
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            total={data.total}
            limit={data.limit}
            onPageChange={setPage}
          />
        )}
      </Card>

      <LeadFormDialog open={formOpen} onOpenChange={setFormOpen} lead={editingLead} />
      <LeadDetailsDialog
        leadId={detailsId}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        onEdit={openEdit}
      />
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Delete this lead?"
        description={`This will permanently remove ${deleteTarget?.name ?? 'this lead'}. This action cannot be undone.`}
        confirmLabel="Delete lead"
        destructive
        loading={deleteLead.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
