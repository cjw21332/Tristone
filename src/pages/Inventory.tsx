import { useState } from 'react';
import { AlertTriangle, ArrowDownToLine, ArrowUpFromLine, Boxes, History, Wallet } from 'lucide-react';
import RecordsPage, { type ColumnDef, type FieldDef } from '@/components/records/RecordsPage';
import IconAction from '@/components/ui/IconAction';
import StatCard from '@/components/ui/StatCard';
import StockDialog, { type StockMode } from '@/components/inventory/StockDialog';
import { Badge } from '@/components/ui/shadcn/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/shadcn/card';
import { useInventory, useMovements, useProjects, type InventoryItem } from '@/lib/models';
import { formatDate, formatMoney } from '@/lib/dates';

const defaults = (): Omit<InventoryItem, 'id'> => ({ name: '', unit: 'pc', quantity: 0, unitCost: NaN, reorderLevel: 0, location: '' });

const fields: FieldDef<InventoryItem>[] = [
  { key: 'name', label: 'Item name', type: 'text', required: true, placeholder: 'e.g. Portland cement' },
  { key: 'unit', label: 'Unit', type: 'text', required: true, placeholder: 'bag, pc, m³…' },
  { key: 'quantity', label: 'Quantity on hand', type: 'number', required: true, min: 0 },
  { key: 'unitCost', label: 'Unit cost', type: 'money', required: true, min: 0 },
  { key: 'reorderLevel', label: 'Reorder level', type: 'number', required: true, min: 0 },
  { key: 'location', label: 'Storage location', type: 'text', placeholder: 'e.g. Main yard' },
];

const low = (i: InventoryItem) => i.quantity <= i.reorderLevel;

const columns: ColumnDef<InventoryItem>[] = [
  { label: 'Item', render: (i) => <span className="font-medium">{i.name}</span>, sort: (i) => i.name },
  { label: 'Location', render: (i) => i.location || '—', sort: (i) => i.location },
  { label: 'On hand', render: (i) => `${i.quantity} ${i.unit}`, sort: (i) => i.quantity, align: 'right' },
  { label: 'Reorder at', render: (i) => i.reorderLevel, align: 'right' },
  { label: 'Unit cost', render: (i) => formatMoney(i.unitCost), sort: (i) => i.unitCost, align: 'right' },
  { label: 'Value', render: (i) => formatMoney(i.quantity * i.unitCost), sort: (i) => i.quantity * i.unitCost, align: 'right' },
  { label: 'Status', render: (i) => (low(i) ? <Badge variant="destructive">Low stock</Badge> : <Badge variant="secondary">OK</Badge>), sort: (i) => Number(low(i)) },
];

export default function Inventory() {
  const { items, add, update, remove } = useInventory();
  const { items: movements } = useMovements();
  const { items: projects } = useProjects();
  const [stock, setStock] = useState<{ item: InventoryItem; mode: StockMode } | null>(null);
  const lowCount = items.filter(low).length;
  const name = (id: string) => items.find((i) => i.id === id);
  const recent = [...movements].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);

  return (
    <>
      <RecordsPage<InventoryItem>
        title="Inventory & Materials"
        subtitle="Stock on hand, usage per project and reorder alerts"
        icon="/icons/inventory-orange.png"
        noun="item"
        items={[...items].sort((a, b) => Number(low(b)) - Number(low(a)) || a.name.localeCompare(b.name))}
        fields={fields}
        columns={columns}
        searchText={(i) => `${i.name} ${i.location} ${i.unit}`}
        defaults={defaults}
        onAdd={add}
        onUpdate={update}
        onRemove={(id) => remove((i) => i.id === id)} // movement history is kept for project material records
        rowClass={(i) => (low(i) ? 'bg-destructive/5' : '')}
        rowActions={(i) => (
          <>
            <IconAction label={`Use ${i.name} on a project`} onClick={() => setStock({ item: i, mode: 'use' })}>
              <ArrowUpFromLine className="h-4 w-4" />
            </IconAction>
            <IconAction label={`Restock ${i.name}`} onClick={() => setStock({ item: i, mode: 'restock' })}>
              <ArrowDownToLine className="h-4 w-4" />
            </IconAction>
          </>
        )}
        summary={
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            <StatCard icon={Boxes} label="Items" value={items.length} />
            <StatCard icon={Wallet} label="Stock value" value={formatMoney(items.reduce((s, i) => s + i.quantity * i.unitCost, 0))} />
            <StatCard icon={AlertTriangle} label="Low on stock" value={lowCount} tone={lowCount ? 'warn' : undefined} hint={items.filter(low).map((i) => i.name).join(', ') || 'All above reorder level'} />
          </div>
        }
        footer={
          <Card className="mt-6">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <History className="h-4 w-4" /> Recent stock movements
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recent.length ? (
                <ul className="divide-y text-sm">
                  {recent.map((m) => {
                    const it = name(m.itemId);
                    return (
                      <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                        <span>
                          <b>{it?.name ?? 'Deleted item'}</b>
                          <span className="text-muted-foreground"> · {formatDate(m.date)}{m.projectId && ` · ${projects.find((p) => p.id === m.projectId)?.title ?? 'project'}`}{m.note && ` · ${m.note}`}</span>
                        </span>
                        <span className={m.quantity < 0 ? 'font-semibold text-destructive' : 'font-semibold text-success'}>
                          {m.quantity > 0 ? '+' : ''}
                          {m.quantity} {it?.unit}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No movements yet. Use the row actions to record usage or deliveries.</p>
              )}
            </CardContent>
          </Card>
        }
      />
      {stock && <StockDialog item={stock.item} mode={stock.mode} onClose={() => setStock(null)} />}
    </>
  );
}
