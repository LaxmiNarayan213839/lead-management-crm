import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { LEAD_SOURCES, LEAD_STATUSES, type Lead, type LeadInput } from '@/types';
import { STATUS_META } from '@/constants';
import { useCreateLead, useUpdateLead } from '@/hooks/useLeads';
import { useToast } from '@/hooks/use-toast';
import { getErrorMessage } from '@/lib/api';

const schema = z.object({
  name: z.string().min(1, 'Name is required').max(120),
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  phone: z.string().min(3, 'Phone number is required').max(40),
  company: z.string().min(1, 'Company name is required').max(120),
  status: z.enum(LEAD_STATUSES),
  source: z.enum(LEAD_SOURCES),
  value: z.coerce.number().min(0, 'Must be 0 or more').default(0),
  createdAt: z.string().optional(),
  notes: z.string().max(2000).optional(),
});

type FormValues = z.input<typeof schema>;

function toDateInput(value?: string): string {
  const d = value ? new Date(value) : new Date();
  return d.toISOString().slice(0, 10);
}

interface LeadFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lead?: Lead | null;
}

export function LeadFormDialog({ open, onOpenChange, lead }: LeadFormDialogProps) {
  const isEdit = !!lead;
  const createLead = useCreateLead();
  const updateLead = useUpdateLead();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      company: '',
      status: 'new',
      source: 'Website',
      value: 0,
      createdAt: toDateInput(),
      notes: '',
    },
  });

  useEffect(() => {
    if (!open) return;
    reset({
      name: lead?.name ?? '',
      email: lead?.email ?? '',
      phone: lead?.phone ?? '',
      company: lead?.company ?? '',
      status: lead?.status ?? 'new',
      source: lead?.source ?? 'Website',
      value: lead?.value ?? 0,
      createdAt: toDateInput(lead?.createdAt),
      notes: lead?.notes ?? '',
    });
  }, [open, lead, reset]);

  const onSubmit = async (values: FormValues) => {
    const payload: LeadInput = {
      ...values,
      value: Number(values.value) || 0,
      createdAt: values.createdAt ? new Date(values.createdAt).toISOString() : undefined,
    };
    try {
      if (isEdit && lead) {
        await updateLead.mutateAsync({ id: lead.id, input: payload });
        toast({ variant: 'success', title: 'Lead updated', description: `${values.name} was saved.` });
      } else {
        await createLead.mutateAsync(payload);
        toast({ variant: 'success', title: 'Lead created', description: `${values.name} was added.` });
      }
      onOpenChange(false);
    } catch (err) {
      toast({ variant: 'destructive', title: 'Something went wrong', description: getErrorMessage(err) });
    }
  };

  const submitting = createLead.isPending || updateLead.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit lead' : 'Add new lead'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the details for this lead.'
              : 'Fill in the details below to add a new lead to your pipeline.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">Name *</Label>
              <Input id="name" placeholder="Jane Doe" {...register('name')} aria-invalid={!!errors.name} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                placeholder="jane@company.com"
                {...register('email')}
                aria-invalid={!!errors.email}
              />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone Number *</Label>
              <Input id="phone" placeholder="+1 (555) 123-4567" {...register('phone')} aria-invalid={!!errors.phone} />
              {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="company">Company Name *</Label>
              <Input id="company" placeholder="Acme Corp" {...register('company')} aria-invalid={!!errors.company} />
              {errors.company && <p className="text-xs text-destructive">{errors.company.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Lead Status *</Label>
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {LEAD_STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {STATUS_META[s].label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Lead Source</Label>
              <Controller
                control={control}
                name="source"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select source" />
                    </SelectTrigger>
                    <SelectContent>
                      {LEAD_SOURCES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="value">Estimated Value ($)</Label>
              <Input id="value" type="number" min={0} step={100} {...register('value')} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="createdAt">Created Date</Label>
              <Input id="createdAt" type="date" {...register('createdAt')} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              rows={3}
              placeholder="Add any context about this lead…"
              {...register('notes')}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEdit ? 'Save changes' : 'Create lead'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
