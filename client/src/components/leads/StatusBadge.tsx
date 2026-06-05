import { Badge } from '@/components/ui/badge';
import { STATUS_META } from '@/constants';
import { cn } from '@/lib/utils';
import type { LeadStatus } from '@/types';

export function StatusBadge({ status, className }: { status: LeadStatus; className?: string }) {
  const meta = STATUS_META[status];
  return (
    <Badge variant={meta.badge} className={cn('gap-1.5', className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} />
      {meta.label}
    </Badge>
  );
}
