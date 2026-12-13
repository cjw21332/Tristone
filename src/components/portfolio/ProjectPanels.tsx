import { Link } from 'react-router-dom';
import { Boxes, HardHat, Receipt } from 'lucide-react';
import EmptyState from '@/components/ui/EmptyState';
import { buttonVariants } from '@/components/ui/shadcn/button';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/shadcn/table';
import { useCosts, useEmployees, useInventory, useMovements } from '@/lib/models';
import { formatDate, formatMoney } from '@/lib/dates';

export function CostsPanel({ projectId }: { projectId: string }) {
  const { items } = useCosts();
  const rows = items.filter((c) => c.projectId === projectId).sort((a, b) => b.date.localeCompare(a.date));
  if (!rows.length)
    return <EmptyState icon={Receipt} title="No expenses recorded" action={<Link to="/costs" className={buttonVariants()}>Record an expense</Link>}>Expenses added in Costs & Receipts for this project appear here.</EmptyState>;
  const byCat = Object.entries(rows.reduce<Record<string, number>>((m, c) => ({ ...m, [c.category]: (m[c.category] ?? 0) + c.amount }), {}));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {byCat.map(([cat, v]) => (
          <span key={cat} className="rounded-full bg-muted px-3 py-1 text-xs">
            {cat}: <b>{formatMoney(v)}</b>
          </span>
        ))}
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Vendor</TableHead>
            <TableHead>Receipt</TableHead>
            <TableHead className="text-right">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((c) => (
            <TableRow key={c.id}>
              <TableCell>{formatDate(c.date)}</TableCell>
              <TableCell>{c.category}</TableCell>
              <TableCell>{c.vendor}</TableCell>
              <TableCell>{c.receiptNo || '—'}</TableCell>
              <TableCell className="text-right tabular-nums">{formatMoney(c.amount)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={4}>Total</TableCell>
            <TableCell className="text-right tabular-nums">{formatMoney(rows.reduce((s, c) => s + c.amount, 0))}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
}

export function CrewPanel({ projectId }: { projectId: string }) {
  const { items } = useEmployees();
  const crew = items.filter((e) => e.projectId === projectId && e.status === 'Active');
  if (!crew.length)
    return <EmptyState icon={HardHat} title="No crew assigned" action={<Link to="/employees" className={buttonVariants()}>Assign employees</Link>}>Set an employee's assigned project in Employees.</EmptyState>;
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {crew.map((e) => (
        <li key={e.id} className="flex items-center gap-3 rounded-xl border p-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent font-bold text-accent-foreground">{e.name.slice(0, 1)}</span>
          <div className="min-w-0">
            <p className="truncate font-medium">{e.name}</p>
            <p className="text-xs text-muted-foreground">
              {e.position} · {e.daysWorked} days this period
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function MaterialsPanel({ projectId }: { projectId: string }) {
  const { items: movements } = useMovements();
  const { items: inventory } = useInventory();
  const used = movements.filter((m) => m.projectId === projectId && m.quantity < 0).sort((a, b) => b.date.localeCompare(a.date));
  if (!used.length)
    return <EmptyState icon={Boxes} title="No materials used yet" action={<Link to="/inventory" className={buttonVariants()}>Record usage</Link>}>Use the “Use on project” action in Inventory to log materials drawn for this site.</EmptyState>;
  const item = (id: string) => inventory.find((i) => i.id === id);
  const value = used.reduce((s, m) => s + -m.quantity * (item(m.itemId)?.unitCost ?? 0), 0);
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>Item</TableHead>
          <TableHead>Note</TableHead>
          <TableHead className="text-right">Quantity</TableHead>
          <TableHead className="text-right">Est. value</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {used.map((m) => {
          const it = item(m.itemId);
          return (
            <TableRow key={m.id}>
              <TableCell>{formatDate(m.date)}</TableCell>
              <TableCell>{it?.name ?? 'Deleted item'}</TableCell>
              <TableCell className="text-muted-foreground">{m.note || '—'}</TableCell>
              <TableCell className="text-right tabular-nums">
                {-m.quantity} {it?.unit}
              </TableCell>
              <TableCell className="text-right tabular-nums">{formatMoney(-m.quantity * (it?.unitCost ?? 0))}</TableCell>
            </TableRow>
          );
        })}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={4}>Estimated material value (at current unit cost)</TableCell>
          <TableCell className="text-right tabular-nums">{formatMoney(value)}</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
