import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ImageIcon, Pencil, Trash2, X } from 'lucide-react';
import AppShell from '../../components/layout/AppShell';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import EntryFormModal, { type EntryInput } from '../../components/portfolio/EntryFormModal';
import { useEntries, useProjects } from '../../lib/models';
import { formatDate } from '../../lib/dates';
import { useToast } from '../../lib/toast';
import { buttonVariants } from '@/components/ui/shadcn/button';
import { cn } from '@/lib/utils';

export default function EntryDetail() {
  const { projectId = '', entryId = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { items: projects } = useProjects();
  const { items: entries, update, remove } = useEntries();
  const [viewer, setViewer] = useState<number | null>(null);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const project = projects.find((p) => p.id === projectId);
  const entry = entries.find((e) => e.id === entryId && e.projectId === projectId);
  const photos = entry?.photos ?? [];

  useEffect(() => {
    if (viewer === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setViewer(null);
      if (e.key === 'ArrowRight') setViewer((v) => (v === null ? v : (v + 1) % photos.length));
      if (e.key === 'ArrowLeft') setViewer((v) => (v === null ? v : (v - 1 + photos.length) % photos.length));
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [viewer, photos.length]);

  if (!project) return <Navigate to="/portfolio-management" replace />;
  if (!entry) return <Navigate to={`/portfolio-management/${projectId}`} replace />;

  const backTo = `/portfolio-management/${projectId}`;

  const save = (input: EntryInput) => {
    try {
      update(entry.id, input);
      setEditing(false);
      toast.success('Entry updated');
    } catch (e) {
      toast.error('Could not save', (e as Error).message);
    }
  };

  return (
    <AppShell
      title={formatDate(entry.date)}
      subtitle={`Progress entry · ${project.title}`}
      icon="/icons/portfolio-orange.png"
      backTo={backTo}
      backLabel="Project"
      actions={
        <>
          <button type="button" className={buttonVariants({ variant: 'outline' })} onClick={() => setEditing(true)}>
            <Pencil className="h-4 w-4" /> Edit
          </button>
          <button type="button" className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'hover:text-destructive')} aria-label="Delete entry" onClick={() => setDeleting(true)}>
            <Trash2 className="h-5 w-5" />
          </button>
        </>
      }
    >
      <section className="rounded-xl border bg-card text-card-foreground shadow-sm flex overflow-hidden">
        <span className="w-1.5 shrink-0 bg-ongoing" aria-hidden="true" />
        <div className="flex-1 p-6">
          <h2 className="mb-3 font-bold text-foreground">Work description</h2>
          <p className="whitespace-pre-line leading-relaxed text-foreground/80">{entry.description}</p>

          <h2 className="mb-3 mt-8 font-bold text-foreground">Photos ({photos.length})</h2>
          {photos.length ? (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {photos.map((src, i) => (
                <li key={i}>
                  <button type="button" onClick={() => setViewer(i)} className="block aspect-square w-full overflow-hidden rounded-lg bg-muted focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/40" aria-label={`Open photo ${i + 1}`}>
                    <img src={src} alt={`Progress photo ${i + 1}`} className="h-full w-full object-cover transition-transform duration-300 hover:scale-105" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center py-8 text-sm text-muted-foreground">
              <ImageIcon className="mb-2 h-10 w-10" strokeWidth={1.5} /> No photos for this entry. Use Edit to add some.
            </div>
          )}
        </div>
      </section>

      {viewer !== null && photos[viewer] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setViewer(null)}>
          <img src={photos[viewer]} alt={`Progress photo ${viewer + 1}`} className="max-h-[85vh] max-w-full rounded-lg object-contain" onClick={(e) => e.stopPropagation()} />
          <p className="absolute bottom-6 left-1/2 -translate-x-1/2 text-sm text-white/80">{viewer + 1} / {photos.length}</p>
          <button type="button" className="absolute right-4 top-4 rounded-full bg-card/15 p-3 text-white hover:bg-card/25" aria-label="Close" onClick={() => setViewer(null)}>
            <X className="h-6 w-6" />
          </button>
          {photos.length > 1 && (
            <>
              <button type="button" className="absolute left-4 rounded-full bg-card/15 p-3 text-white hover:bg-card/25" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); setViewer((viewer - 1 + photos.length) % photos.length); }}>
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button type="button" className="absolute right-4 rounded-full bg-card/15 p-3 text-white hover:bg-card/25" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); setViewer((viewer + 1) % photos.length); }}>
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
        </div>
      )}

      <EntryFormModal open={editing} initial={entry} minDate={project.startDate} onClose={() => setEditing(false)} onSubmit={save} />
      <ConfirmDialog
        open={deleting}
        title="Delete entry?"
        message={`The ${formatDate(entry.date)} entry and its ${photos.length} photo(s) will be permanently deleted.`}
        onConfirm={() => {
          remove((e) => e.id === entry.id);
          toast.success('Entry deleted');
          navigate(backTo, { replace: true });
        }}
        onCancel={() => setDeleting(false)}
      />
    </AppShell>
  );
}
