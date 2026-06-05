import { cn } from '@/lib/utils';

export function Logo({ className, showText = true }: { className?: string; showText?: boolean }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden>
          <path
            d="M9 21V11l7 5 7-5v10"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {showText && (
        <div className="leading-tight">
          <span className="block text-base font-bold tracking-tight">LeadFlow</span>
          <span className="block text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
            CRM
          </span>
        </div>
      )}
    </div>
  );
}
