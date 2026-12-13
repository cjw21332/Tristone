import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowUpRight, Boxes, Building2, CalendarClock, ClipboardList, Receipt, Wallet } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import StatCard from '@/components/ui/StatCard';
import StatusBadge from '@/components/portfolio/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/shadcn/card';
import { Progress } from '@/components/ui/shadcn/progress';
import { timeProgress, useCosts, useEmployees, useEntries, useInventory, useProjects } from '@/lib/models';
import { daysBetween, formatDate, formatMoney, todayISO } from '@/lib/dates';

const MODULES = [
  { title: 'Projects', description: 'Progress logs, crew, materials, files', icon: '/icons/portfolio-orange.png', hover: '/icons/portfolio-white.png', to: '/portfolio-management' },
  { title: 'Costs & Receipts', description: 'Expenses per project', icon: '/icons/costs-orange.png', hover: '/icons/costs-white.png', to: '/costs' },
  { title: 'Employees & Payroll', description: 'Roster, days worked, payslips', icon: '/icons/employees-orange.png', hover: '/icons/employees-white.png', to: '/employees' },
  { title: 'Inventory & Materials', description: 'Stock, usage and reorders', icon: '/icons/inventory-orange.png', hover: '/icons/inventory-white.png', to: '/inventory' },
  { title: 'Reports & Analytics', description: 'Budgets, spend and exports', icon: '/icons/reports-orange.png', hover: '/icons/reports-white.png', to: '/reports' },
];

export default function Dashboard() {
  const { items: projects } = useProjects();
  const { items: costs } = useCosts();
  const { items: employees } = useEmployees();
  const { items: inventory } = useInventory();
  const { items: entries } = useEntries();

  const ongoing = projects.filter((p) => p.status === 'Ongoing');
  const overdue = ongoing.filter((p) => daysBetween(p.deadline) > 0);
  const month = todayISO().slice(0, 7);
  const monthSpend = costs.filter((c) => c.date.startsWith(month)).reduce((s, c) => s + c.amount, 0);
  const payroll = employees.filter((e) => e.status === 'Active').reduce((s, e) => s + e.dailyRate * e.daysWorked, 0);
  const low = inventory.filter((i) => i.quantity <= i.reorderLevel);
  const upcoming = [...ongoing].sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 5);
  const title = (id: string) => projects.find((p) => p.id === id)?.title ?? '—';
  const activity = [
    ...entries.map((e) => ({ id: e.id, date: e.date, icon: ClipboardList, text: `Progress logged on ${title(e.projectId)}`, to: `/portfolio-management/${e.projectId}/entries/${e.id}` })),
    ...costs.map((c) => ({ id: c.id, date: c.date, icon: Receipt, text: `${formatMoney(c.amount)} · ${c.vendor} (${title(c.projectId)})`, to: '/costs' })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  return (
    <AppShell title="Dashboard" subtitle={new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}>
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Building2} label="Ongoing projects" value={ongoing.length} hint={`${projects.length} total`} />
        <StatCard icon={CalendarClock} label="Overdue" value={overdue.length} tone={overdue.length ? 'warn' : 'good'} hint={overdue.map((p) => p.title).join(', ') || 'All on schedule'} />
        <StatCard icon={Receipt} label="Spend this month" value={formatMoney(monthSpend)} />
        <StatCard icon={Wallet} label="Open payroll" value={formatMoney(payroll)} hint="Current period, gross" />
      </div>

      {low.length > 0 && (
        <Link to="/inventory" className="mb-6 flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm hover:bg-destructive/10">
          <AlertTriangle className="h-5 w-5 shrink-0 text-destructive" />
          <span>
            <b>{low.length} item{low.length > 1 ? 's' : ''} low on stock:</b> {low.map((i) => `${i.name} (${i.quantity} ${i.unit})`).join(', ')}
          </span>
          <ArrowUpRight className="ml-auto h-4 w-4 shrink-0" />
        </Link>
      )}

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Upcoming deadlines</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {upcoming.length ? (
              upcoming.map((p) => {
                const left = -daysBetween(p.deadline);
                return (
                  <Link key={p.id} to={`/portfolio-management/${p.id}`} className="block rounded-lg p-2 -m-2 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                      <span className="truncate font-medium">{p.title}</span>
                      <span className={left < 0 ? 'shrink-0 font-medium text-destructive' : 'shrink-0 text-muted-foreground'}>
                        {left < 0 ? `${-left} days overdue` : `${left} days left · ${formatDate(p.deadline)}`}
                      </span>
                    </div>
                    <Progress value={timeProgress(p)} className="h-1.5" aria-label={`${p.title} timeline`} />
                  </Link>
                );
              })
            ) : (
              <p className="text-sm text-muted-foreground">No ongoing projects.</p>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Recent activity</CardTitle>
          </CardHeader>
          <CardContent>
            {activity.length ? (
              <ul className="space-y-3">
                {activity.map((a) => (
                  <li key={a.id}>
                    <Link to={a.to} className="flex items-start gap-3 text-sm hover:text-primary">
                      <a.icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                      <span className="min-w-0 flex-1 truncate">{a.text}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{formatDate(a.date)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">Nothing logged yet.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Modules</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {MODULES.map((m) => (
          <Link
            key={m.to}
            to={m.to}
            className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40"
          >
            <span className="absolute inset-0 bg-gradient-to-b from-brand to-brand-light opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true" />
            <ArrowUpRight className="absolute right-4 top-4 h-5 w-5 text-primary transition-colors group-hover:text-white group-focus-visible:text-white" />
            <span className="relative h-12 w-12">
              <img src={m.icon} alt="" className="absolute inset-0 h-12 w-12 object-contain transition-opacity group-hover:opacity-0 group-focus-visible:opacity-0" />
              <img src={m.hover} alt="" className="absolute inset-0 h-12 w-12 object-contain opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
            </span>
            <span className="relative mt-4 font-bold transition-colors group-hover:text-white group-focus-visible:text-white">{m.title}</span>
            <span className="relative mt-0.5 text-xs text-muted-foreground transition-colors group-hover:text-white/90 group-focus-visible:text-white/90">{m.description}</span>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard icon={Boxes} label="Inventory items" value={inventory.length} />
        <StatCard icon={Wallet} label="Stock value" value={formatMoney(inventory.reduce((s, i) => s + i.quantity * i.unitCost, 0))} />
        <StatCard icon={Receipt} label="All-time spend" value={formatMoney(costs.reduce((s, c) => s + c.amount, 0))} />
        <Card className="flex items-center justify-between p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Completed</p>
            <p className="mt-1 text-2xl font-bold">{projects.length - ongoing.length}</p>
          </div>
          <StatusBadge status="Completed" />
        </Card>
      </div>
    </AppShell>
  );
}
