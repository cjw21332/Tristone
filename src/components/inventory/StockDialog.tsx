import { useEffect, useState, type FormEvent } from 'react';
import Modal from '@/components/ui/Modal';
import { SelectField, TextField } from '@/components/ui/Field';
import { Button } from '@/components/ui/shadcn/button';
import { useInventory, useMovements, useProjects, type InventoryItem } from '@/lib/models';
import { todayISO } from '@/lib/dates';
import { useToast } from '@/lib/toast';

export type StockMode = 'use' | 'restock';

/** Record material used on a project (stock out) or a delivery (stock in); updates quantity + history. */
export default function StockDialog({ item, mode, onClose }: { item: InventoryItem | null; mode: StockMode; onClose: () => void }) {
  const toast = useToast();
  const { update } = useInventory();
  const { add } = useMovements();
  const { items: projects } = useProjects();
  const [qty, setQty] = useState<number>(NaN);
  const [projectId, setProjectId] = useState('');
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  useEffect(() => {
    if (!item) return;
    setQty(NaN);
    setProjectId('');
    setDate(todayISO());
    setNote('');
    setErrors({});
  }, [item]);

  if (!item) return null;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs = {
      qty: !(qty > 0) ? 'Enter a quantity above 0.' : mode === 'use' && qty > item.quantity ? `Only ${item.quantity} ${item.unit} on hand.` : undefined,
      projectId: mode === 'use' && !projectId ? 'Select the project it was used on.' : undefined,
      date: !date ? 'Date is required.' : date > todayISO() ? 'Date cannot be in the future.' : undefined,
    };
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return;
    const delta = mode === 'use' ? -qty : qty;
    try {
      add({ itemId: item.id, projectId: projectId || undefined, date, quantity: delta, note: note.trim() });
      update(item.id, { quantity: item.quantity + delta });
      toast.success(mode === 'use' ? 'Usage recorded' : 'Stock added', `${item.name}: ${item.quantity + delta} ${item.unit} on hand`);
      onClose();
    } catch (err) {
      toast.error('Could not save', (err as Error).message);
    }
  };

  return (
    <Modal open onClose={onClose} title={mode === 'use' ? `Use ${item.name}` : `Restock ${item.name}`} description={`${item.quantity} ${item.unit} on hand`} size="sm">
      <form onSubmit={submit} noValidate className="space-y-4">
        <TextField label={`Quantity (${item.unit})`} type="number" min={0} step="any" value={Number.isNaN(qty) ? '' : qty} onChange={(e) => setQty(e.target.valueAsNumber)} error={errors.qty} autoFocus />
        {mode === 'use' && (
          <SelectField label="Used on project" value={projectId} onChange={(e) => setProjectId(e.target.value)} error={errors.projectId}>
            <option value="" disabled>
              Select project…
            </option>
            {projects.filter((p) => p.status === 'Ongoing').map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </SelectField>
        )}
        <TextField label="Date" type="date" max={todayISO()} value={date} onChange={(e) => setDate(e.target.value)} error={errors.date} />
        <TextField label="Note" value={note} onChange={(e) => setNote(e.target.value)} placeholder={mode === 'use' ? 'e.g. Slab pour, level 2' : 'e.g. Delivery DR-1042'} maxLength={120} />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{mode === 'use' ? 'Record usage' : 'Add stock'}</Button>
        </div>
      </form>
    </Modal>
  );
}
