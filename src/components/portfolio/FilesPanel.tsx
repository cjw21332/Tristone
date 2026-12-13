import { useMemo, useRef, useState } from 'react';
import { ChevronRight, Download, FileText, Folder, FolderPlus, Pencil, Trash2, Upload } from 'lucide-react';
import ConfirmDialog from '../ui/ConfirmDialog';
import FolderModal from './FolderModal';
import { MAX_FILE_BYTES, useFiles, type FileItem } from '../../lib/models';
import { formatDate, todayISO } from '../../lib/dates';
import { useToast } from '../../lib/toast';
import { buttonVariants } from '@/components/ui/shadcn/button';
import { cn } from '@/lib/utils';

const ACCEPT = '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.jpg,.jpeg,.png,.gif,.webp';

function formatSize(bytes?: number) {
  if (bytes == null) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

const ext = (name: string) => name.split('.').pop()?.toLowerCase() ?? '';
const ICON_COLOR: Record<string, string> = { pdf: 'text-destructive', doc: 'text-blue-700', docx: 'text-blue-700', xls: 'text-success', xlsx: 'text-success', csv: 'text-success' };

const readAsDataUrl = (f: File) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(f);
  });

export default function FilesPanel({ projectId }: { projectId: string }) {
  const { items: all, add, update, remove } = useFiles();
  const toast = useToast();
  const [folderId, setFolderId] = useState<string | null>(null);
  const [naming, setNaming] = useState<{ mode: 'new' } | { mode: 'rename'; item: FileItem } | null>(null);
  const [deleting, setDeleting] = useState<FileItem | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const files = useMemo(() => all.filter((f) => f.projectId === projectId), [all, projectId]);
  const here = files
    .filter((f) => f.parentId === folderId)
    .sort((a, b) => (a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === 'folder' ? -1 : 1));

  const trail: FileItem[] = [];
  for (let id = folderId; id; ) {
    const f = files.find((x) => x.id === id);
    if (!f) break;
    trail.unshift(f);
    id = f.parentId;
  }

  const descendants = (id: string): string[] => files.filter((f) => f.parentId === id).flatMap((f) => [f.id, ...descendants(f.id)]);

  const upload = async (list: FileList | null) => {
    if (!list?.length) return;
    const tooBig = Array.from(list).filter((f) => f.size > MAX_FILE_BYTES);
    const ok = Array.from(list).filter((f) => f.size <= MAX_FILE_BYTES);
    if (tooBig.length) toast.warning(`${tooBig.length} file(s) over ${formatSize(MAX_FILE_BYTES)} skipped`, tooBig.map((f) => f.name).join(', '));
    try {
      for (const f of ok) {
        add({ projectId, parentId: folderId, name: f.name, kind: 'file', size: f.size, dataUrl: await readAsDataUrl(f), uploadedAt: todayISO() });
      }
      if (ok.length) toast.success(`${ok.length} file(s) uploaded`);
    } catch (e) {
      toast.error('Upload failed', (e as Error).message);
    }
    if (input.current) input.current.value = '';
  };

  const saveName = (name: string) => {
    try {
      if (naming?.mode === 'rename') update(naming.item.id, { name });
      else add({ projectId, parentId: folderId, name, kind: 'folder', uploadedAt: todayISO() });
      setNaming(null);
    } catch (e) {
      toast.error('Could not save', (e as Error).message);
    }
  };

  const confirmDelete = () => {
    if (!deleting) return;
    const ids = new Set([deleting.id, ...descendants(deleting.id)]);
    remove((f) => ids.has(f.id));
    toast.success(`${deleting.kind === 'folder' ? 'Folder' : 'File'} deleted`, deleting.name);
    setDeleting(null);
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Folder path" className="flex flex-wrap items-center gap-1 text-sm">
          <button type="button" onClick={() => setFolderId(null)} className={`rounded px-1.5 py-0.5 hover:bg-muted ${folderId ? 'text-brand' : 'font-semibold text-foreground'}`}>
            All files
          </button>
          {trail.map((f, i) => (
            <span key={f.id} className="flex items-center gap-1">
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
              <button type="button" onClick={() => setFolderId(f.id)} className={`rounded px-1.5 py-0.5 hover:bg-muted ${i === trail.length - 1 ? 'font-semibold text-foreground' : 'text-brand'}`}>
                {f.name}
              </button>
            </span>
          ))}
        </nav>
        <div className="flex gap-2">
          <button type="button" className={buttonVariants()} onClick={() => input.current?.click()}>
            <Upload className="h-4 w-4" /> Upload
          </button>
          <button type="button" className={buttonVariants({ variant: 'outline' })} onClick={() => setNaming({ mode: 'new' })}>
            <FolderPlus className="h-4 w-4" /> New folder
          </button>
          <input ref={input} type="file" multiple accept={ACCEPT} hidden onChange={(e) => upload(e.target.files)} />
        </div>
      </div>

      {here.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border-2 border-dashed border-border py-14 text-center text-muted-foreground">
          <Folder className="mb-3 h-12 w-12 text-muted-foreground/50" strokeWidth={1.5} />
          <p className="font-medium text-foreground/80">This folder is empty</p>
          <p className="mt-1 text-sm">Upload contracts, permits, plans (up to {formatSize(MAX_FILE_BYTES)} each) or create a folder.</p>
        </div>
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border">
          {here.map((f) => (
            <li key={f.id} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                {f.kind === 'folder' ? <Folder className="h-5 w-5 text-ongoing" /> : <FileText className={`h-5 w-5 ${ICON_COLOR[ext(f.name)] ?? 'text-muted-foreground'}`} />}
              </span>
              <div className="min-w-0 flex-1">
                {f.kind === 'folder' ? (
                  <button type="button" onClick={() => setFolderId(f.id)} className="truncate text-left text-sm font-semibold text-foreground hover:text-brand">
                    {f.name}
                  </button>
                ) : (
                  <a href={f.dataUrl} download={f.name} className="block truncate text-sm font-semibold text-foreground hover:text-brand">
                    {f.name}
                  </a>
                )}
                <p className="text-xs text-muted-foreground">
                  {f.kind === 'folder' ? `${files.filter((x) => x.parentId === f.id).length} item(s)` : formatSize(f.size)} · {formatDate(f.uploadedAt)}
                </p>
              </div>
              {f.kind === 'file' && f.dataUrl && (
                <a href={f.dataUrl} download={f.name} className={buttonVariants({ variant: 'ghost', size: 'icon' })} aria-label={`Download ${f.name}`}>
                  <Download className="h-4 w-4" />
                </a>
              )}
              <button type="button" className={buttonVariants({ variant: 'ghost', size: 'icon' })} aria-label={`Rename ${f.name}`} onClick={() => setNaming({ mode: 'rename', item: f })}>
                <Pencil className="h-4 w-4" />
              </button>
              <button type="button" className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'hover:text-destructive')} aria-label={`Delete ${f.name}`} onClick={() => setDeleting(f)}>
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <FolderModal
        open={!!naming}
        title={naming?.mode === 'rename' ? 'Rename' : 'New folder'}
        initialName={naming?.mode === 'rename' ? naming.item.name : ''}
        existing={here.map((f) => f.name)}
        onClose={() => setNaming(null)}
        onSubmit={saveName}
      />
      <ConfirmDialog
        open={!!deleting}
        title={`Delete ${deleting?.kind ?? ''}?`}
        message={deleting?.kind === 'folder' ? `"${deleting.name}" and everything inside it will be permanently deleted.` : `"${deleting?.name}" will be permanently deleted.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
