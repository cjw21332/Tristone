import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, FolderOpen, MapPin, Plus, Search } from 'lucide-react';
import AppShell from '../../components/layout/AppShell';
import Tabs from '../../components/ui/Tabs';
import ProjectFormModal, { type ProjectInput } from '../../components/portfolio/ProjectFormModal';
import StatusBadge from '../../components/portfolio/StatusBadge';
import { timeProgress, useProjects } from '../../lib/models';
import { daysBetween, formatDate } from '../../lib/dates';
import { useToast } from '../../lib/toast';
import { buttonVariants } from '@/components/ui/shadcn/button';
import { cn } from '@/lib/utils';

const FILTERS = ['All', 'Ongoing', 'Completed'] as const;
type Filter = (typeof FILTERS)[number];

export default function ProjectList() {
  const { items: projects, add } = useProjects();
  const toast = useToast();
  const [filter, setFilter] = useState<Filter>('All');
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter(
      (p) => (filter === 'All' || p.status === filter) && (!q || [p.title, p.client, p.siteLocation].some((s) => s.toLowerCase().includes(q))),
    );
  }, [projects, filter, query]);

  const handleAdd = (input: ProjectInput) => {
    try {
      add(input);
      setModalOpen(false);
      toast.success('Project added', input.title);
    } catch (e) {
      toast.error('Could not save project', (e as Error).message);
    }
  };

  return (
    <AppShell
      title="Portfolio Management"
      subtitle={`${projects.length} projects`}
      icon="/icons/portfolio-orange.png"
      actions={
        <button type="button" className={buttonVariants()} onClick={() => setModalOpen(true)}>
          <Plus className="h-5 w-5" strokeWidth={3} /> Add a project
        </button>
      }
    >
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-xs">
          <span className="sr-only">Search projects</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, client or site…" className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring pl-9" />
        </label>
        <Tabs tabs={FILTERS} value={filter} onChange={setFilter} label="Filter projects by status" />
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm flex flex-col items-center px-6 py-16 text-center">
          <FolderOpen className="mb-3 h-12 w-12 text-muted-foreground/50" />
          <p className="font-semibold text-foreground">{projects.length ? 'No projects match your filters' : 'No projects yet'}</p>
          <p className="mt-1 text-sm text-muted-foreground">{projects.length ? 'Try a different search or status.' : 'Add your first project to start tracking progress.'}</p>
          {!projects.length && (
            <button type="button" className={cn(buttonVariants(), 'mt-5')} onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" /> Add a project
            </button>
          )}
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((p) => {
              const pct = timeProgress(p);
              const overdue = p.status === 'Ongoing' && daysBetween(p.deadline) > 0;
              return (
                <li key={p.id} className="animate-fadeIn">
                  <Link
                    to={`/portfolio-management/${p.id}`}
                    aria-label={`${p.title} — ${p.client}, ${p.status}`}
                    className="rounded-xl border bg-card text-card-foreground shadow-sm group flex h-full overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/30"
                  >
                    <span className={`w-1.5 shrink-0 ${p.status === 'Ongoing' ? 'bg-ongoing' : 'bg-success'}`} aria-hidden="true" />
                    <div className="flex-1 p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h2 className="text-lg font-bold text-foreground group-hover:text-brand">{p.title}</h2>
                        <StatusBadge status={p.status} />
                      </div>
                      <p className="mt-0.5 text-sm text-muted-foreground">{p.client}</p>
                      <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                        <p className="flex items-center gap-1.5">
                          <CalendarDays className="h-4 w-4" /> {formatDate(p.startDate)} → {formatDate(p.deadline)}
                        </p>
                        <p className="flex items-center gap-1.5 truncate">
                          <MapPin className="h-4 w-4 shrink-0" /> {p.siteLocation}
                        </p>
                      </div>
                      <div className="mt-4">
                        <div className="mb-1 flex justify-between text-xs font-medium">
                          <span className={overdue ? 'text-destructive' : 'text-muted-foreground'}>{overdue ? 'Past deadline' : 'Timeline'}</span>
                          <span className="text-foreground/80">{pct}%</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Timeline elapsed">
                          <div className={`h-full rounded-full ${overdue ? 'bg-destructive' : p.status === 'Completed' ? 'bg-success' : 'bg-brand'}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
        </ul>
      )}

      <ProjectFormModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmit={handleAdd} />
    </AppShell>
  );
}
