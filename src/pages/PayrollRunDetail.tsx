import { Navigate, useParams } from 'react-router-dom';
import { Printer } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import { Button } from '@/components/ui/shadcn/button';
import { Card } from '@/components/ui/shadcn/card';
import { usePayrollRuns, useSettings } from '@/lib/models';
import { formatDate, formatMoney } from '@/lib/dates';

export default function PayrollRunDetail() {
  const { runId } = useParams();
  const { items } = usePayrollRuns();
  const { settings } = useSettings();
  const run = items.find((r) => r.id === runId);
  if (!run) return <Navigate to="/payroll" replace />;
  const period = `${formatDate(run.periodStart)} – ${formatDate(run.periodEnd)}`;

  return (
    <AppShell
      title="Payslips"
      subtitle={`${period} · ${formatMoney(run.total)} total`}
      backTo="/payroll"
      backLabel="Payroll"
      actions={
        <Button onClick={() => window.print()}>
          <Printer className="h-4 w-4" /> Print / save PDF
        </Button>
      }
    >
      <div className="grid gap-4 md:grid-cols-2 print:block">
        {run.lines.map((l) => (
          <Card key={l.employeeId} className="print-break p-6 print:mb-6 print:border-black print:shadow-none">
            <div className="flex items-start justify-between gap-4 border-b pb-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">{settings.companyName}</p>
                <p className="text-lg font-bold">Payslip</p>
              </div>
              <p className="text-right text-xs text-muted-foreground">
                Pay period
                <br />
                <span className="font-medium text-foreground">{period}</span>
              </p>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-y-1.5 text-sm">
              <dt className="text-muted-foreground">Employee</dt>
              <dd className="text-right font-medium">{l.name}</dd>
              <dt className="text-muted-foreground">Position</dt>
              <dd className="text-right">{l.position}</dd>
              <dt className="text-muted-foreground">Daily rate</dt>
              <dd className="text-right tabular-nums">{formatMoney(l.dailyRate)}</dd>
              <dt className="text-muted-foreground">Days worked</dt>
              <dd className="text-right tabular-nums">{l.daysWorked}</dd>
            </dl>
            <div className="mt-3 flex justify-between border-t pt-3 font-bold">
              <span>Gross pay</span>
              <span className="tabular-nums">{formatMoney(l.gross)}</span>
            </div>
            <p className="mt-6 text-xs text-muted-foreground">Received by: ______________________ Date: __________</p>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
