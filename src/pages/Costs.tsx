import { useState } from 'react';
import { CalendarRange, Receipt, Wallet } from 'lucide-react';
import RecordsPage, { type ColumnDef, type FieldDef } from '@/components/records/RecordsPage';
import StatCard from '@/components/ui/StatCard';
import { selectClass } from '@/components/ui/Field';
import { cn } from '@/lib/utils';
import { CATEGORIES, useCosts, useProjects, type Cost } from '@/lib/models';
import { formatDate, formatMoney, todayISO } from '@/lib/dates';

const defaults = (): Omit<Cost, 'id'> => ({ date: todayISO(), projectId: '', category: 'Materials', vendor: '', receiptNo: '', amount: NaN, notes: '' });

export default function Costs() {
  const { items, add, update, remove } = useCosts();
  const { items: projects } = useProjects();
  const [projectFilter, setProjectFilter] = useState('');
  const projectName = (id: string) => projects.find((p) => p.id === id)?.title ?? '—';

  const fields: FieldDef<Cost>[] = [
    { key: 'date', label: 'Date', type: 'date', required: true, validate: (v) => ((v as string) > todayISO() ? 'Date cannot be in the future.' : undefined) },
    { key: 'projectId', label: 'Project', type: 'select', required: true, options: projects.map((p) => ({ value: p.id, label: p.title })), validate: (v) => (projects.some((p) => p.id === v) ? undefined : 'Select a project.') },
    { key: 'category', label: 'Category', type: 'select', required: true, options: CATEGORIES.map((c) => ({ value: c, label: c })) },
    { key: 'amount', label: 'Amount', type: 'money', required: true, min: 0.01, placeholder: '0.00' },
    { key: 'vendor', label: 'Vendor / payee', type: 'text', required: true, placeholder: 'e.g. BuildMart' },
    { key: 'receiptNo', label: 'Receipt / OR no.', type: 'text', placeholder: 'Optional' },
    { key: 'notes', label: 'Notes', type: 'textarea' },
  ];

  const columns: ColumnDef<Cost>[] = [
    { label: 'Date', render: (c) => formatDate(c.date), sort: (c) => c.date },
    { label: 'Project', render: (c) => projectName(c.projectId), sort: (c) => projectName(c.projectId) },
    { label: 'Category', render: (c) => c.category, sort: (c) => c.category },
    { label: 'Vendor', render: (c) => c.vendor, sort: (c) => c.vendor },
    { label: 'Receipt', render: (c) => c.receiptNo || '—' },
    { label: 'Amount', render: (c) => <span className="font-medium">{formatMoney(c.amount)}</span>, sort: (c) => c.amount, align: 'right' },
  ];

  const filtered = items.filter((c) => !projectFilter || c.projectId === projectFilter).sort((a, b) => b.date.localeCompare(a.date));
  const month = todayISO().slice(0, 7);
  const total = filtered.reduce((s, c) => s + c.amount, 0);
  const thisMonth = filtered.filter((c) => c.date.startsWith(month)).reduce((s, c) => s + c.amount, 0);

  return (
    <RecordsPage<Cost>
      title="Costs & Receipts"
      subtitle="Every expense recorded against a project"
      icon="/icons/costs-orange.png"
      noun="expense"
      items={filtered}
      fields={fields}
      columns={columns}
      searchText={(c) => `${c.vendor} ${c.category} ${c.receiptNo} ${projectName(c.projectId)} ${c.notes}`}
      defaults={defaults}
      onAdd={add}
      onUpdate={update}
      onRemove={(id) => remove((c) => c.id === id)}
      filters={
        <select aria-label="Filter by project" value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)} className={cn(selectClass, 'h-9 w-auto')}>
          <option value="">All projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      }
      summary={
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          <StatCard icon={Wallet} label="Total recorded" value={formatMoney(total)} />
          <StatCard icon={CalendarRange} label="This month" value={formatMoney(thisMonth)} />
          <StatCard icon={Receipt} label="Receipts" value={filtered.length} />
        </div>
      }
    />
  );
}
