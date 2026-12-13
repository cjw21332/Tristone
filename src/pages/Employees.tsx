import { Link } from 'react-router-dom';
import { CalendarCheck, HardHat, Wallet } from 'lucide-react';
import RecordsPage, { type ColumnDef, type FieldDef } from '@/components/records/RecordsPage';
import StatCard from '@/components/ui/StatCard';
import { Badge } from '@/components/ui/shadcn/badge';
import { buttonVariants } from '@/components/ui/shadcn/button';
import { useEmployees, useProjects, type Employee } from '@/lib/models';
import { formatMoney } from '@/lib/dates';

const defaults = (): Omit<Employee, 'id'> => ({ name: '', position: '', phone: '', dailyRate: NaN, daysWorked: 0, status: 'Active', projectId: '' });
const pay = (e: Employee) => e.dailyRate * e.daysWorked;

export default function Employees() {
  const { items, add, update, remove } = useEmployees();
  const { items: projects } = useProjects();
  const site = (id?: string) => projects.find((p) => p.id === id)?.title;
  const active = items.filter((e) => e.status === 'Active');

  const fields: FieldDef<Employee>[] = [
    { key: 'name', label: 'Full name', type: 'text', required: true },
    { key: 'position', label: 'Position', type: 'text', required: true, placeholder: 'e.g. Mason, Foreman' },
    { key: 'phone', label: 'Phone', type: 'tel', validate: (v) => (v && !/^[\d+\-()\s]{7,20}$/.test(v as string) ? 'Enter a valid phone number.' : undefined) },
    { key: 'status', label: 'Status', type: 'select', required: true, options: [{ value: 'Active', label: 'Active' }, { value: 'Inactive', label: 'Inactive' }] },
    { key: 'projectId', label: 'Assigned project', type: 'select', options: projects.filter((p) => p.status === 'Ongoing').map((p) => ({ value: p.id, label: p.title })) },
    { key: 'dailyRate', label: 'Daily rate', type: 'money', required: true, min: 0 },
    { key: 'daysWorked', label: 'Days worked (open period)', type: 'number', required: true, min: 0, validate: (v) => ((v as number) > 31 ? 'Cannot exceed 31 days.' : !Number.isInteger(v) ? 'Use whole days.' : undefined) },
  ];

  const columns: ColumnDef<Employee>[] = [
    { label: 'Name', render: (e) => <span className="font-medium">{e.name}</span>, sort: (e) => e.name },
    { label: 'Position', render: (e) => e.position, sort: (e) => e.position },
    { label: 'Site', render: (e) => (site(e.projectId) ? <Link className="text-primary hover:underline" to={`/portfolio-management/${e.projectId}`}>{site(e.projectId)}</Link> : <span className="text-muted-foreground">Unassigned</span>), sort: (e) => site(e.projectId) ?? '' },
    { label: 'Phone', render: (e) => e.phone || '—' },
    { label: 'Status', render: (e) => <Badge variant={e.status === 'Active' ? 'default' : 'secondary'}>{e.status}</Badge>, sort: (e) => e.status },
    { label: 'Daily rate', render: (e) => formatMoney(e.dailyRate), sort: (e) => e.dailyRate, align: 'right' },
    { label: 'Days', render: (e) => e.daysWorked, sort: (e) => e.daysWorked, align: 'right' },
    { label: 'Gross pay', render: (e) => <b>{formatMoney(pay(e))}</b>, sort: pay, align: 'right' },
  ];

  return (
    <RecordsPage<Employee>
      title="Employees"
      subtitle="Crew roster, site assignment and days worked this period"
      icon="/icons/employees-orange.png"
      noun="employee"
      items={items}
      fields={fields}
      columns={columns}
      searchText={(e) => `${e.name} ${e.position} ${e.phone} ${e.status} ${site(e.projectId) ?? ''}`}
      defaults={defaults}
      onAdd={add}
      onUpdate={update}
      onRemove={(id) => remove((e) => e.id === id)}
      headerActions={
        <Link to="/payroll" className={buttonVariants({ variant: 'outline' })}>
          <Wallet className="h-4 w-4" /> Payroll
        </Link>
      }
      summary={
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          <StatCard icon={HardHat} label="Active employees" value={active.length} hint={`${items.length} total · ${active.filter((e) => !site(e.projectId)).length} unassigned`} />
          <StatCard icon={Wallet} label="Open-period payroll" value={formatMoney(active.reduce((s, e) => s + pay(e), 0))} hint="Active staff, gross" />
          <StatCard icon={CalendarCheck} label="Days logged" value={active.reduce((s, e) => s + e.daysWorked, 0)} />
        </div>
      }
    />
  );
}
