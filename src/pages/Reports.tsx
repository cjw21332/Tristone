import { Download, Printer } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/shadcn/table';
import { usePayrollRuns } from '@/lib/models';
import AppShell from '../components/layout/AppShell';
import StatCard from '../components/ui/StatCard';
import { CATEGORIES, useCosts, useEmployees, useInventory, useProjects } from '../lib/models';
import { daysBetween, formatMoney, todayISO } from '../lib/dates';
import { buttonVariants } from '@/components/ui/shadcn/button';

function Bar({ label, value, max, money = true }: { label: string; value: number; max: number; money?: boolean }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <li>
      <div className="mb-1 flex justify-between gap-3 text-sm">
        <span className="truncate text-foreground/80">{label}</span>
        <span className="shrink-0 font-semibold tabular-nums text-foreground">{money ? formatMoney(value) : value}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
      </div>
    </li>
  );
}

function downloadCsv(name: string, rows: (string | number)[][]) {
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function Reports() {
  const { items: projects } = useProjects();
  const { items: costs } = useCosts();
  const { items: employees } = useEmployees();
  const { items: inventory } = useInventory();

  const ongoing = projects.filter((p) => p.status === 'Ongoing');
  const overdue = ongoing.filter((p) => daysBetween(p.deadline) > 0);
  const totalCost = costs.reduce((s, c) => s + c.amount, 0);
  const byProject = projects
    .map((p) => ({ id: p.id, name: p.title, client: p.client, status: p.status, budget: p.budget ?? 0, total: costs.filter((c) => c.projectId === p.id).reduce((s, c) => s + c.amount, 0) }))
    .sort((a, b) => b.total - a.total);
  const byCategory = CATEGORIES.map((cat) => ({ cat, total: costs.filter((c) => c.category === cat).reduce((s, c) => s + c.amount, 0) })).filter((x) => x.total > 0);
  const payroll = employees.filter((e) => e.status === 'Active').reduce((s, e) => s + e.dailyRate * e.daysWorked, 0);
  const stockValue = inventory.reduce((s, i) => s + i.quantity * i.unitCost, 0);
  const lowStock = inventory.filter((i) => i.quantity <= i.reorderLevel);

  const { items: runs } = usePayrollRuns();
  const paidOut = runs.reduce((s, r) => s + r.total, 0);
  const exportCsv = () =>
    downloadCsv(`tristone-costs-by-project-${todayISO()}.csv`, [['Project', 'Client', 'Status', 'Budget', 'Spent', 'Variance'], ...byProject.map((r) => [r.name, r.client, r.status, r.budget.toFixed(2), r.total.toFixed(2), (r.budget - r.total).toFixed(2)])]);

  return (
    <AppShell
      title="Reports & Analytics"
      subtitle="Live totals across every module"
      icon="/icons/reports-orange.png"
      actions={
        <>
          <button type="button" className={buttonVariants({ variant: 'outline' })} onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print
          </button>
          <button type="button" className={buttonVariants({ variant: 'outline' })} onClick={exportCsv} disabled={!projects.length}>
            <Download className="h-4 w-4" /> Export CSV
          </button>
        </>
      }
    >
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Ongoing projects" value={ongoing.length} hint={`${projects.length - ongoing.length} completed`} />
        <StatCard label="Overdue" value={overdue.length} tone={overdue.length ? 'warn' : undefined} hint={overdue.map((p) => p.title).join(', ') || 'All on schedule'} />
        <StatCard label="Total project costs" value={formatMoney(totalCost)} hint={`${costs.length} receipts`} />
        <StatCard label="Payroll" value={formatMoney(payroll)} hint={`Open period · ${formatMoney(paidOut)} paid in ${runs.length} closed run(s)`} />
      </div>

      <section className="mb-6 overflow-hidden rounded-xl border bg-card shadow-sm">
        <h2 className="border-b px-6 py-4 font-bold">Budget vs. actual</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Project</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Budget</TableHead>
              <TableHead className="text-right">Spent</TableHead>
              <TableHead className="text-right">Variance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {byProject.map((r) => {
              const variance = r.budget - r.total;
              return (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.name}</TableCell>
                  <TableCell>{r.status}</TableCell>
                  <TableCell className="text-right tabular-nums">{r.budget ? formatMoney(r.budget) : '—'}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatMoney(r.total)}</TableCell>
                  <TableCell className={`text-right tabular-nums ${r.budget && variance < 0 ? 'font-semibold text-destructive' : ''}`}>{r.budget ? formatMoney(variance) : '—'}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border bg-card text-card-foreground shadow-sm p-6">
          <h2 className="mb-4 font-bold text-foreground">Costs by project</h2>
          {byProject.length ? (
            <ul className="space-y-3">
              {byProject.map((r) => (
                <Bar key={r.name} label={r.name} value={r.total} max={byProject[0].total} />
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No projects yet.</p>
          )}
        </section>

        <section className="rounded-xl border bg-card text-card-foreground shadow-sm p-6">
          <h2 className="mb-4 font-bold text-foreground">Costs by category</h2>
          {byCategory.length ? (
            <ul className="space-y-3">
              {byCategory.map((r) => (
                <Bar key={r.cat} label={r.cat} value={r.total} max={Math.max(...byCategory.map((x) => x.total))} />
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No expenses recorded yet.</p>
          )}
        </section>

        <section className="rounded-xl border bg-card text-card-foreground shadow-sm p-6 lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-bold text-foreground">Inventory</h2>
            <p className="text-sm text-muted-foreground">
              Stock value <b className="text-foreground">{formatMoney(stockValue)}</b> · {inventory.length} items
            </p>
          </div>
          {lowStock.length ? (
            <ul className="divide-y divide-border rounded-lg border border-destructive/30 bg-destructive/5">
              {lowStock.map((i) => (
                <li key={i.id} className="flex justify-between px-4 py-2.5 text-sm">
                  <span className="font-medium text-foreground">{i.name}</span>
                  <span className="text-destructive">
                    {i.quantity} {i.unit} left (reorder at {i.reorderLevel})
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">All items are above their reorder level.</p>
          )}
        </section>
      </div>
    </AppShell>
  );
}
