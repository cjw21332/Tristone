import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarClock, FileText, Lock, Users, Wallet } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import EmptyState from '@/components/ui/EmptyState';
import StatCard from '@/components/ui/StatCard';
import { Button, buttonVariants } from '@/components/ui/shadcn/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/shadcn/card';
import { Input } from '@/components/ui/shadcn/input';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/shadcn/table';
import { useEmployees, usePayrollRuns, useSettings } from '@/lib/models';
import { formatDate, formatMoney, parseISODate, todayISO } from '@/lib/dates';
import { useToast } from '@/lib/toast';

export default function Payroll() {
  const toast = useToast();
  const navigate = useNavigate();
  const { items: employees, update } = useEmployees();
  const { items: runs, add } = usePayrollRuns();
  const { settings, save } = useSettings();
  const [closing, setClosing] = useState(false);
  const active = employees.filter((e) => e.status === 'Active');
  const total = active.reduce((s, e) => s + e.dailyRate * e.daysWorked, 0);
  const history = [...runs].sort((a, b) => b.periodEnd.localeCompare(a.periodEnd));

  const setDays = (id: string, raw: string) => {
    const n = Number(raw);
    if (raw === '' || !Number.isInteger(n) || n < 0 || n > 31) return toast.error('Days must be a whole number from 0 to 31');
    update(id, { daysWorked: n });
  };

  const closePeriod = () => {
    try {
      const end = todayISO();
      const run = add({
        periodStart: settings.payPeriodStart,
        periodEnd: end,
        closedOn: end,
        lines: active.map((e) => ({ employeeId: e.id, name: e.name, position: e.position, dailyRate: e.dailyRate, daysWorked: e.daysWorked, gross: e.dailyRate * e.daysWorked })),
        total,
      });
      active.forEach((e) => update(e.id, { daysWorked: 0 }));
      const next = parseISODate(end)!;
      next.setDate(next.getDate() + 1); // next period starts the day after this one ends
      save({ payPeriodStart: `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}` });
      toast.success('Pay period closed', `${formatMoney(total)} for ${active.length} employees`);
      navigate(`/payroll/${run.id}`);
    } catch (e) {
      toast.error('Could not close period', (e as Error).message);
    }
    setClosing(false);
  };

  return (
    <AppShell
      title="Payroll"
      subtitle={`Open period since ${formatDate(settings.payPeriodStart)}`}
      icon="/icons/employees-orange.png"
      actions={
        <Button onClick={() => setClosing(true)} disabled={!active.length}>
          <Lock className="h-4 w-4" /> Close period
        </Button>
      }
    >
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-3">
        <StatCard icon={Wallet} label="Open-period gross" value={formatMoney(total)} />
        <StatCard icon={Users} label="Active employees" value={active.length} />
        <StatCard icon={CalendarClock} label="Past runs" value={runs.length} hint={history[0] ? `Last: ${formatDate(history[0].periodEnd)}` : 'None yet'} />
      </div>

      <Card className="mb-6 overflow-hidden">
        <CardHeader>
          <CardTitle className="text-base">Current period</CardTitle>
          <CardDescription>Enter days worked for each active employee, then close the period to lock it in and print payslips.</CardDescription>
        </CardHeader>
        {active.length ? (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead>Employee</TableHead>
                <TableHead>Position</TableHead>
                <TableHead className="text-right">Daily rate</TableHead>
                <TableHead className="w-28 text-right">Days</TableHead>
                <TableHead className="text-right">Gross</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {active.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-medium">{e.name}</TableCell>
                  <TableCell>{e.position}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatMoney(e.dailyRate)}</TableCell>
                  <TableCell className="text-right">
                    <Input
                      key={`${e.id}-${e.daysWorked}`}
                      type="number"
                      min={0}
                      max={31}
                      defaultValue={e.daysWorked}
                      aria-label={`Days worked by ${e.name}`}
                      className="ml-auto h-8 w-20 text-right"
                      onBlur={(ev) => Number(ev.target.value) !== e.daysWorked && setDays(e.id, ev.target.value)}
                      onKeyDown={(ev) => ev.key === 'Enter' && (ev.target as HTMLInputElement).blur()}
                    />
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">{formatMoney(e.dailyRate * e.daysWorked)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell colSpan={4} className="text-right">
                  Total
                </TableCell>
                <TableCell className="text-right tabular-nums">{formatMoney(total)}</TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        ) : (
          <CardContent>
            <EmptyState icon={Users} title="No active employees" action={<Link to="/employees" className={buttonVariants()}>Add employees</Link>} />
          </CardContent>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Payroll history</CardTitle>
        </CardHeader>
        <CardContent>
          {history.length ? (
            <ul className="divide-y">
              {history.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-medium">
                      {formatDate(r.periodStart)} – {formatDate(r.periodEnd)}
                    </p>
                    <p className="text-sm text-muted-foreground">{r.lines.length} employees</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold tabular-nums">{formatMoney(r.total)}</span>
                    <Link to={`/payroll/${r.id}`} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                      <FileText className="h-4 w-4" /> Payslips
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No closed periods yet.</p>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={closing}
        title="Close this pay period?"
        message={`This records ${formatMoney(total)} for ${active.length} active employees (${formatDate(settings.payPeriodStart)} – ${formatDate(todayISO())}) and resets everyone's days worked to 0.`}
        confirmLabel="Close period"
        destructive={false}
        onConfirm={closePeriod}
        onCancel={() => setClosing(false)}
      />
    </AppShell>
  );
}
