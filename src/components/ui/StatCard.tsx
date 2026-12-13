import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/shadcn/card';
import { cn } from '@/lib/utils';

interface Props {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: 'warn' | 'good';
  icon?: LucideIcon;
}

export default function StatCard({ label, value, hint, tone, icon: Icon }: Props) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
        {Icon && (
          <span className={cn('rounded-md p-1.5', tone === 'warn' ? 'bg-destructive/10 text-destructive' : 'bg-accent text-accent-foreground')}>
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <p className={cn('mt-1 text-2xl font-bold tabular-nums', tone === 'warn' && 'text-destructive', tone === 'good' && 'text-success')}>{value}</p>
      {hint && <p className="mt-0.5 truncate text-xs text-muted-foreground">{hint}</p>}
    </Card>
  );
}
