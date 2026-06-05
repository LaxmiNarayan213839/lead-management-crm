import { useState } from 'react';
import {
  Mail,
  Phone,
  Building2,
  Calendar,
  Tag,
  DollarSign,
  Pencil,
  Trash2,
  Clock,
  FileText,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { StatusBadge } from './StatusBadge';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useLead, useDeleteLead } from '@/hooks/useLeads';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency, formatDate, formatDateTime, getInitials } from '@/lib/utils';
import { getErrorMessage } from '@/lib/api';
import type { Lead } from '@/types';

interface LeadDetailsDialogProps {
  leadId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (lead: Lead) => void;
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="break-words text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}

export function LeadDetailsDialog({ leadId, open, onOpenChange, onEdit }: LeadDetailsDialogProps) {
  const { data: lead, isLoading } = useLead(open ? leadId : null);
  const deleteLead = useDeleteLead();
  const { toast } = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleDelete = async () => {
    if (!lead) return;
    try {
      await deleteLead.mutateAsync(lead.id);
      toast({ variant: 'success', title: 'Lead deleted', description: `${lead.name} was removed.` });
      setConfirmOpen(false);
      onOpenChange(false);
    } catch (err) {
      toast({ variant: 'destructive', title: 'Delete failed', description: getErrorMessage(err) });
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-[600px]">
          <DialogHeader className="text-left">
            <DialogTitle>Lead Details</DialogTitle>
            <DialogDescription>Full information and activity history.</DialogDescription>
          </DialogHeader>

          {isLoading || !lead ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Skeleton className="h-14 w-14 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-4 w-28" />
                </div>
              </div>
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <Avatar className="h-14 w-14 border text-base">
                    <AvatarFallback>{getInitials(lead.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-lg font-bold">{lead.name}</h3>
                    <p className="text-sm text-muted-foreground">{lead.company}</p>
                  </div>
                </div>
                <StatusBadge status={lead.status} />
              </div>

              <div className="grid gap-4 rounded-xl border bg-muted/30 p-4 sm:grid-cols-2">
                <InfoRow icon={Mail} label="Email" value={lead.email} />
                <InfoRow icon={Phone} label="Phone" value={lead.phone} />
                <InfoRow icon={Building2} label="Company" value={lead.company} />
                <InfoRow icon={Tag} label="Source" value={lead.source} />
                <InfoRow icon={DollarSign} label="Estimated Value" value={formatCurrency(lead.value)} />
                <InfoRow icon={Calendar} label="Created" value={formatDate(lead.createdAt)} />
              </div>

              {lead.notes && (
                <div className="space-y-2">
                  <h4 className="flex items-center gap-2 text-sm font-semibold">
                    <FileText className="h-4 w-4 text-muted-foreground" /> Notes
                  </h4>
                  <p className="rounded-lg border bg-background p-3 text-sm text-muted-foreground">
                    {lead.notes}
                  </p>
                </div>
              )}

              <div className="space-y-3">
                <h4 className="flex items-center gap-2 text-sm font-semibold">
                  <Clock className="h-4 w-4 text-muted-foreground" /> Activity History
                </h4>
                <ol className="relative space-y-4 border-l pl-5">
                  {[...lead.activities]
                    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
                    .map((activity, i) => (
                      <li key={activity._id ?? i} className="relative">
                        <span className="absolute -left-[1.42rem] top-1 h-2.5 w-2.5 rounded-full border-2 border-background bg-primary" />
                        <p className="text-sm font-medium">{activity.message}</p>
                        <p className="text-xs text-muted-foreground">{formatDateTime(activity.at)}</p>
                      </li>
                    ))}
                </ol>
              </div>

              <Separator />

              <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                <Button
                  variant="destructive"
                  onClick={() => setConfirmOpen(true)}
                  className="sm:order-1"
                >
                  <Trash2 className="h-4 w-4" /> Delete
                </Button>
                <Button onClick={() => onEdit(lead)} className="sm:order-2">
                  <Pencil className="h-4 w-4" /> Edit lead
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete this lead?"
        description={`This will permanently remove ${lead?.name ?? 'this lead'} and their activity history. This action cannot be undone.`}
        confirmLabel="Delete lead"
        destructive
        loading={deleteLead.isPending}
        onConfirm={handleDelete}
      />
    </>
  );
}
