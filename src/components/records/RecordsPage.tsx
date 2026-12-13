import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Inbox, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import EmptyState from '@/components/ui/EmptyState';
import { SelectField, TextArea, TextField } from '@/components/ui/Field';
import { Button } from '@/components/ui/shadcn/button';
import { Card } from '@/components/ui/shadcn/card';
import { Input } from '@/components/ui/shadcn/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/shadcn/table';
import IconAction from '@/components/ui/IconAction';
import { useToast } from '@/lib/toast';
import { cn } from '@/lib/utils';

export interface FieldDef<T> {
  key: keyof T & string;
  label: string;
  type: 'text' | 'number' | 'money' | 'date' | 'select' | 'textarea' | 'tel';
  options?: { value: string; label: string }[];
  required?: boolean;
  min?: number;
  placeholder?: string;
  /** Extra rule; return an error message or undefined. */
  validate?: (value: unknown, form: Partial<T>) => string | undefined;
}

export interface ColumnDef<T> {
  label: string;
  render: (row: T) => ReactNode;
  /** Value to sort by; omit to make the column unsortable. */
  sort?: (row: T) => string | number;
  align?: 'right';
}

interface Props<T extends { id: string }> {
  title: string;
  subtitle?: string;
  icon: string;
  noun: string; // "expense", "employee"…
  items: T[];
  fields: FieldDef<T>[];
  columns: ColumnDef<T>[];
  searchText: (row: T) => string;
  defaults: () => Omit<T, 'id'>;
  onAdd: (v: Omit<T, 'id'>) => void;
  onUpdate: (id: string, v: Partial<T>) => void;
  onRemove: (id: string) => void;
  summary?: ReactNode;
  rowClass?: (row: T) => string;
  rowActions?: (row: T) => ReactNode;
  headerActions?: ReactNode;
  filters?: ReactNode;
  footer?: ReactNode;
}

const PAGE = 10;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Config-driven list + add/edit/delete screen shared by Costs, Employees and Inventory. */
export default function RecordsPage<T extends { id: string }>(p: Props<T>) {
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<{ col: number; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<T | 'new' | null>(null);
  const [deleting, setDeleting] = useState<T | null>(null);
  const [form, setForm] = useState<Partial<T>>({});
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const { defaults, items, searchText, columns } = p;

  useEffect(() => {
    if (!editing) return;
    setForm(editing === 'new' ? (defaults() as Partial<T>) : { ...editing });
    setErrors({});
  }, [editing, defaults]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? items.filter((r) => searchText(r).toLowerCase().includes(q)) : items;
    const key = sort && columns[sort.col]?.sort;
    if (!sort || !key) return list;
    return [...list].sort((a, b) => {
      const x = key(a);
      const y = key(b);
      return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * sort.dir;
    });
  }, [items, searchText, query, sort, columns]);

  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, pages - 1);
  const visible = rows.slice(current * PAGE, current * PAGE + PAGE);

  const toggleSort = (col: number) =>
    setSort((s) => (s?.col !== col ? { col, dir: 1 } : s.dir === 1 ? { col, dir: -1 } : null));

  const set = (k: string, v: unknown) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const errs: Record<string, string | undefined> = {};
    for (const f of p.fields) {
      const v = form[f.key];
      const numeric = f.type === 'number' || f.type === 'money';
      const empty = v === undefined || v === '' || (numeric && Number.isNaN(v));
      if (f.required && empty) errs[f.key] = `${f.label} is required.`;
      else if (numeric && !empty && f.min !== undefined && (v as number) < f.min) errs[f.key] = `${f.label} must be at least ${f.min}.`;
      else errs[f.key] = f.validate?.(v, form);
    }
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return;

    const clean = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])) as Partial<T>;
    try {
      if (editing === 'new') {
        p.onAdd(clean as Omit<T, 'id'>);
        toast.success(`${cap(p.noun)} added`);
      } else if (editing) {
        p.onUpdate(editing.id, clean);
        toast.success(`${cap(p.noun)} updated`);
      }
      setEditing(null);
    } catch (e) {
      toast.error('Could not save', (e as Error).message);
    }
  };

  const renderField = (f: FieldDef<T>) => {
    const common = { label: f.label, error: errors[f.key], placeholder: f.placeholder };
    const v = form[f.key] as unknown;
    if (f.type === 'select')
      return (
        <SelectField key={f.key} {...common} value={(v as string) ?? ''} onChange={(e) => set(f.key, e.target.value)}>
          <option value="" disabled={f.required}>
            {f.required ? `Select ${f.label.toLowerCase()}…` : '— None —'}
          </option>
          {f.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </SelectField>
      );
    if (f.type === 'textarea')
      return <TextArea key={f.key} {...common} className="sm:col-span-2" value={(v as string) ?? ''} onChange={(e) => set(f.key, e.target.value)} rows={3} maxLength={1000} />;
    if (f.type === 'number' || f.type === 'money')
      return (
        <TextField
          key={f.key}
          {...common}
          type="number"
          inputMode="decimal"
          min={f.min}
          step={f.type === 'money' ? '0.01' : '1'}
          value={v === undefined || Number.isNaN(v) ? '' : String(v)}
          onChange={(e) => set(f.key, e.target.value === '' ? undefined : e.target.valueAsNumber)}
        />
      );
    return <TextField key={f.key} {...common} type={f.type} value={(v as string) ?? ''} onChange={(e) => set(f.key, e.target.value)} maxLength={120} />;
  };

  return (
    <AppShell
      title={p.title}
      subtitle={p.subtitle}
      icon={p.icon}
      actions={
        <>
          {p.headerActions}
          <Button onClick={() => setEditing('new')}>
            <Plus className="h-4 w-4" strokeWidth={3} /> Add {p.noun}
          </Button>
        </>
      }
    >
      {p.summary && <div className="mb-6">{p.summary}</div>}

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b p-4">
          <label className="relative block w-full sm:max-w-xs">
            <span className="sr-only">Search {p.noun}s</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              placeholder={`Search ${p.noun}s…`}
              className="h-9 pl-9"
            />
          </label>
          {p.filters}
          <span className="ml-auto text-xs text-muted-foreground">
            {rows.length} of {items.length}
          </span>
        </div>

        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Inbox}
              title={items.length ? 'Nothing matches your search' : `No ${p.noun}s yet`}
              action={
                !items.length && (
                  <Button onClick={() => setEditing('new')}>
                    <Plus className="h-4 w-4" /> Add {p.noun}
                  </Button>
                )
              }
            />
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  {columns.map((c, i) => (
                    <TableHead key={c.label} className={cn('whitespace-nowrap', c.align === 'right' && 'text-right')} aria-sort={sort?.col === i ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}>
                      {c.sort ? (
                        <button type="button" onClick={() => toggleSort(i)} className={cn('inline-flex items-center gap-1 rounded hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', c.align === 'right' && 'flex-row-reverse')}>
                          {c.label}
                          {sort?.col === i ? sort.dir === 1 ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" /> : <ArrowUpDown className="h-3.5 w-3.5 opacity-40" />}
                        </button>
                      ) : (
                        c.label
                      )}
                    </TableHead>
                  ))}
                  <TableHead className="w-px">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((r) => (
                  <TableRow key={r.id} className={p.rowClass?.(r)}>
                    {columns.map((c) => (
                      <TableCell key={c.label} className={cn('whitespace-nowrap', c.align === 'right' && 'text-right tabular-nums')}>
                        {c.render(r)}
                      </TableCell>
                    ))}
                    <TableCell className="whitespace-nowrap py-1 text-right">
                      <div className="flex justify-end gap-0.5">
                        {p.rowActions?.(r)}
                        <IconAction label={`Edit ${p.noun}`} onClick={() => setEditing(r)}>
                          <Pencil className="h-4 w-4" />
                        </IconAction>
                        <IconAction label={`Delete ${p.noun}`} danger onClick={() => setDeleting(r)}>
                          <Trash2 className="h-4 w-4" />
                        </IconAction>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {pages > 1 && (
              <div className="flex items-center justify-end gap-2 border-t px-4 py-2 text-sm">
                <span className="text-muted-foreground">
                  Page {current + 1} of {pages}
                </span>
                <Button variant="outline" size="icon" className="h-8 w-8" aria-label="Previous page" disabled={current === 0} onClick={() => setPage(current - 1)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8" aria-label="Next page" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </Card>
      {p.footer}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? `Add ${p.noun}` : `Edit ${p.noun}`}>
        <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {p.fields.map(renderField)}
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit">{editing === 'new' ? `Add ${p.noun}` : 'Save changes'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title={`Delete ${p.noun}?`}
        message={`This ${p.noun} will be permanently deleted.`}
        onConfirm={() => {
          if (deleting) p.onRemove(deleting.id);
          toast.success(`${cap(p.noun)} deleted`);
          setDeleting(null);
        }}
        onCancel={() => setDeleting(null)}
      />
    </AppShell>
  );
}
