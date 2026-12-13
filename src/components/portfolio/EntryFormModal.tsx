import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import Modal from '../ui/Modal';
import { TextArea, TextField } from '../ui/Field';
import type { ProgressEntry } from '../../lib/models';
import { todayISO } from '../../lib/dates';
import { fileToCompressedDataUrl } from '../../lib/images';
import { useToast } from '../../lib/toast';
import { buttonVariants } from '@/components/ui/shadcn/button';
import { cn } from '@/lib/utils';

export type EntryInput = Pick<ProgressEntry, 'date' | 'description' | 'photos'>;

interface Props {
  open: boolean;
  initial?: ProgressEntry;
  minDate?: string;
  onClose: () => void;
  onSubmit: (e: EntryInput) => void;
}

export default function EntryFormModal({ open, initial, minDate, onClose, onSubmit }: Props) {
  const toast = useToast();
  const [date, setDate] = useState(todayISO());
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<{ date?: string; description?: string }>({});
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setDate(initial?.date ?? todayISO());
    setDescription(initial?.description ?? '');
    setPhotos(initial?.photos ?? []);
    setErrors({});
  }, [open, initial]);

  const addPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    const results = await Promise.allSettled(Array.from(files).map((f) => fileToCompressedDataUrl(f)));
    setBusy(false);
    const ok = results.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
    const failed = results.filter((r) => r.status === 'rejected').length;
    setPhotos((p) => [...p, ...ok]);
    if (failed) toast.error(`${failed} file(s) skipped`, 'Only image files can be added.');
    if (fileInput.current) fileInput.current.value = '';
  };

  const handleSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    const e = {
      date: !date
        ? 'Date is required.'
        : date > todayISO()
          ? 'Progress date cannot be in the future.'
          : minDate && date < minDate
            ? 'Date cannot be before the project start date.'
            : undefined,
      description: description.trim() ? undefined : 'Describe the work done.',
    };
    setErrors(e);
    if (e.date || e.description) return;
    onSubmit({ date, description: description.trim(), photos });
  };

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Edit progress entry' : 'Add progress entry'} size="lg">
      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-5">
          <TextField label="Date" type="date" value={date} min={minDate} max={todayISO()} onChange={(e) => setDate(e.target.value)} error={errors.date} />
          <TextArea label="Work description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What was done today? Any issues or delays?" rows={8} maxLength={3000} error={errors.description} />
        </div>

        <div>
          <span className="field-label">Photos</span>
          <div className="flex h-[300px] flex-col rounded-lg border-2 border-dashed border-border p-3">
            <div className="custom-scrollbar flex-1 overflow-y-auto">
              {photos.length ? (
                <ul className="grid grid-cols-3 gap-2">
                  {photos.map((src, i) => (
                    <li key={i} className="relative aspect-square overflow-hidden rounded-lg bg-muted">
                      <img src={src} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setPhotos((p) => p.filter((_, j) => j !== i))}
                        className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        aria-label={`Remove photo ${i + 1}`}
                      >
                        <X className="h-3.5 w-3.5" strokeWidth={3} />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex h-full flex-col items-center justify-center text-center text-sm text-muted-foreground">
                  <ImagePlus className="mb-2 h-10 w-10" strokeWidth={1.5} />
                  No photos yet
                </div>
              )}
            </div>
            <button type="button" className={cn(buttonVariants({ variant: 'outline' }), 'mt-3 self-center')} disabled={busy} onClick={() => fileInput.current?.click()}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} Add photos
            </button>
            <input ref={fileInput} type="file" accept="image/*" multiple hidden onChange={(e) => addPhotos(e.target.files)} />
          </div>
        </div>

        <div className="flex justify-end gap-3 md:col-span-2">
          <button type="button" className={buttonVariants({ variant: 'outline' })} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={buttonVariants()} disabled={busy}>
            {initial ? 'Save changes' : 'Add progress'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
