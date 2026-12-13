import { useEffect, useState, type FormEvent } from 'react';
import Modal from '../ui/Modal';
import { SelectField, TextArea, TextField } from '../ui/Field';
import type { Project } from '../../lib/models';
import { todayISO } from '../../lib/dates';
import { buttonVariants } from '@/components/ui/shadcn/button';

export type ProjectInput = Omit<Project, 'id'>;
type Errors = Partial<Record<keyof ProjectInput, string>>;

const EMPTY: ProjectInput = { title: '', client: '', startDate: todayISO(), deadline: '', siteLocation: '', description: '', status: 'Ongoing', budget: undefined };

function validateProject(p: ProjectInput): Errors {
  const e: Errors = {};
  if (!p.title.trim()) e.title = 'Project title is required.';
  if (!p.client.trim()) e.client = "Client's name is required.";
  if (!p.siteLocation.trim()) e.siteLocation = 'Site location is required.';
  if (!p.startDate) e.startDate = 'Start date is required.';
  if (!p.deadline) e.deadline = 'Deadline is required.';
  else if (p.startDate && p.deadline < p.startDate) e.deadline = 'Deadline must be on or after the start date.';
  if (p.budget !== undefined && (Number.isNaN(p.budget) || p.budget < 0)) e.budget = 'Budget must be 0 or more.';
  return e;
}

interface Props {
  open: boolean;
  initial?: Project;
  onClose: () => void;
  onSubmit: (p: ProjectInput) => void;
}

export default function ProjectFormModal({ open, initial, onClose, onSubmit }: Props) {
  const [form, setForm] = useState<ProjectInput>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => {
    if (open) {
      setForm(initial ? { ...initial } : { ...EMPTY, startDate: todayISO() });
      setErrors({});
    }
  }, [open, initial]);

  const set = <K extends keyof ProjectInput>(k: K, v: ProjectInput[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const handleSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    const e = validateProject(form);
    setErrors(e);
    if (Object.keys(e).length) return;
    onSubmit({ ...form, title: form.title.trim(), client: form.client.trim(), siteLocation: form.siteLocation.trim(), description: form.description.trim() });
  };

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Edit project' : 'Add a project'} size="lg">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <TextField label="Project title" value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Riverside Townhomes" error={errors.title} maxLength={80} />
          <TextField label="Start date" type="date" value={form.startDate} onChange={(e) => set('startDate', e.target.value)} error={errors.startDate} />
          <TextField label="Deadline" type="date" value={form.deadline} min={form.startDate} onChange={(e) => set('deadline', e.target.value)} error={errors.deadline} />
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <TextField label="Client" value={form.client} onChange={(e) => set('client', e.target.value)} placeholder="Client's name" error={errors.client} maxLength={80} />
          <TextField label="Site location" value={form.siteLocation} onChange={(e) => set('siteLocation', e.target.value)} placeholder="Construction site address" error={errors.siteLocation} maxLength={120} />
          <SelectField label="Status" value={form.status} onChange={(e) => set('status', e.target.value as ProjectInput['status'])}>
            <option>Ongoing</option>
            <option>Completed</option>
          </SelectField>
        </div>
        <TextField
          label="Budget (optional)"
          type="number"
          min={0}
          step="0.01"
          inputMode="decimal"
          value={form.budget === undefined || Number.isNaN(form.budget) ? '' : form.budget}
          onChange={(e) => set('budget', e.target.value === '' ? undefined : e.target.valueAsNumber)}
          error={errors.budget}
          hint="Used to compare planned vs. actual spend."
        />
        <TextArea label="Project description" value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Scope, phases, notes…" rows={5} maxLength={2000} />
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className={buttonVariants({ variant: 'outline' })} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={buttonVariants()}>
            {initial ? 'Save changes' : 'Add project'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
