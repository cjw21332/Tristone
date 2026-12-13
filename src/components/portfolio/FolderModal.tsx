import { useEffect, useState, type FormEvent } from 'react';
import Modal from '../ui/Modal';
import { TextField } from '../ui/Field';
import { buttonVariants } from '@/components/ui/shadcn/button';

interface Props {
  open: boolean;
  title: string;
  initialName?: string;
  existing: string[];
  onClose: () => void;
  onSubmit: (name: string) => void;
}

/** Name prompt used for "New folder" and "Rename". */
export default function FolderModal({ open, title, initialName = '', existing, onClose, onSubmit }: Props) {
  const [name, setName] = useState('');
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (open) {
      setName(initialName);
      setError(undefined);
    }
  }, [open, initialName]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) return setError('Enter a name.');
    if (/[\\/:*?"<>|]/.test(n)) return setError('Name cannot contain \\ / : * ? " < > |');
    if (n !== initialName && existing.some((x) => x.toLowerCase() === n.toLowerCase())) return setError('An item with this name already exists here.');
    onSubmit(n);
  };

  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <TextField label="Name" value={name} onChange={(e) => { setName(e.target.value); setError(undefined); }} error={error} maxLength={80} />
        <div className="flex justify-end gap-3">
          <button type="button" className={buttonVariants({ variant: 'outline' })} onClick={onClose}>Cancel</button>
          <button type="submit" className={buttonVariants()}>Save</button>
        </div>
      </form>
    </Modal>
  );
}
