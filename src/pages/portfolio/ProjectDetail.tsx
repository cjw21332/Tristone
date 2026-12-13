import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, ClipboardList, ImageIcon, MapPin, Pencil, Plus, RotateCcw, Trash2, User } from 'lucide-react';
import AppShell from '../../components/layout/AppShell';
import Tabs from '../../components/ui/Tabs';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import StatusBadge from '../../components/portfolio/StatusBadge';
import ProjectFormModal, { type ProjectInput } from '../../components/portfolio/ProjectFormModal';
import EntryFormModal, { type EntryInput } from '../../components/portfolio/EntryFormModal';
import FilesPanel from '../../components/portfolio/FilesPanel';
import { CostsPanel, CrewPanel, MaterialsPanel } from '@/components/portfolio/ProjectPanels';
import { Progress } from '@/components/ui/shadcn/progress';
import { timeProgress, useCosts, useEmployees, useEntries, useFiles, useProjects } from '../../lib/models';
import { daysBetween, formatDate, formatMoney } from '../../lib/dates';
import { useToast } from '../../lib/toast';
import { buttonVariants } from '@/components/ui/shadcn/button';
import { cn } from '@/lib/utils';

const TABS = ['Progress', 'Costs', 'Crew', 'Materials', 'Files'] as const;

export default function ProjectDetail() {
  const { projectId = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { items: projects, update, remove } = useProjects();
  const { items: allEntries, add: addEntry, remove: removeEntries } = useEntries();
  const { items: allFiles, remove: removeFiles } = useFiles();
  const { items: allCosts, remove: removeCosts } = useCosts();
  const { items: employees, update: updateEmployee } = useEmployees();
  const [tab, setTab] = useState<(typeof TABS)[number]>('Progress');
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const project = projects.find((p) => p.id === projectId);
  const entries = useMemo(
    () => allEntries.filter((e) => e.projectId === projectId).sort((a, b) => b.date.localeCompare(a.date)),
    [allEntries, projectId],
  );

  if (!project) return <Navigate to="/portfolio-management" replace />;

  const elapsed = daysBetween(project.startDate);
  const remaining = daysBetween(project.deadline) * -1;
  const pct = timeProgress(project);
  const spent = allCosts.filter((c) => c.projectId === project.id).reduce((s, c) => s + c.amount, 0);
  const budget = project.budget ?? 0;
  const budgetPct = budget > 0 ? Math.round((spent / budget) * 100) : 0;

  const guard = (fn: () => void, ok: string) => {
    try {
      fn();
      toast.success(ok);
      return true;
    } catch (e) {
      toast.error('Could not save', (e as Error).message);
      return false;
    }
  };

  const saveProject = (input: ProjectInput) => guard(() => update(project.id, input), 'Project updated') && setEditing(false);
  const saveEntry = (input: EntryInput) => guard(() => addEntry({ ...input, projectId: project.id }), 'Progress entry added') && setAdding(false);
  const toggleStatus = () => guard(() => update(project.id, { status: project.status === 'Ongoing' ? 'Completed' : 'Ongoing' }), project.status === 'Ongoing' ? 'Marked as completed' : 'Project reopened');
  const deleteProject = () => {
    removeEntries((e) => e.projectId === project.id);
    removeFiles((f) => f.projectId === project.id);
    removeCosts((c) => c.projectId === project.id);
    employees.filter((e) => e.projectId === project.id).forEach((e) => updateEmployee(e.id, { projectId: '' }));
    remove((p) => p.id === project.id);
    toast.success('Project deleted', project.title);
    navigate('/portfolio-management', { replace: true });
  };

  return (
    <AppShell
      title={project.title}
      subtitle="Project progress"
      icon="/icons/portfolio-orange.png"
      backTo="/portfolio-management"
      backLabel="Projects"
      actions={
        <>
          <button type="button" className={buttonVariants({ variant: 'outline' })} onClick={toggleStatus}>
            {project.status === 'Ongoing' ? <CheckCircle2 className="h-4 w-4" /> : <RotateCcw className="h-4 w-4" />}
            {project.status === 'Ongoing' ? 'Mark completed' : 'Reopen'}
          </button>
          <button type="button" className={buttonVariants({ variant: 'outline' })} onClick={() => setEditing(true)}>
            <Pencil className="h-4 w-4" /> Edit
          </button>
          <button type="button" className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'hover:text-destructive')} aria-label="Delete project" onClick={() => setConfirmDelete(true)}>
            <Trash2 className="h-5 w-5" />
          </button>
        </>
      }
    >
      <div className="mb-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <section className="rounded-xl border bg-card text-card-foreground shadow-sm p-6 lg:col-span-2">
          <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <StatusBadge status={project.status} />
            <span className="flex items-center gap-1.5"><User className="h-4 w-4" /> {project.client}</span>
            <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {project.siteLocation}</span>
          </div>
          <h2 className="mb-2 font-bold text-foreground">Description</h2>
          <p className="whitespace-pre-line leading-relaxed text-foreground/80">{project.description || <span className="italic text-muted-foreground">No description yet. Use Edit to add the scope of work.</span>}</p>
        </section>

        <section className="rounded-xl border bg-card text-card-foreground shadow-sm p-6">
          {elapsed >= 0 ? (
            <p>
              <span className="text-5xl font-bold text-foreground">{elapsed}</span>
              <span className="ml-1 text-xl font-semibold text-foreground">day{elapsed === 1 ? '' : 's'}</span>
              <span className="ml-2 text-sm text-muted-foreground">since start</span>
            </p>
          ) : (
            <p className="text-xl font-semibold text-foreground">Starts in {-elapsed} day{elapsed === -1 ? '' : 's'}</p>
          )}
          <dl className="mt-4 space-y-1.5 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Started</dt><dd className="font-medium">{formatDate(project.startDate)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Deadline</dt><dd className="font-medium">{formatDate(project.deadline)}</dd></div>
            {project.status === 'Ongoing' && (
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Remaining</dt>
                <dd className={`font-medium ${remaining < 0 ? 'text-destructive' : ''}`}>{remaining < 0 ? `${-remaining} days overdue` : `${remaining} days`}</dd>
              </div>
            )}
          </dl>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Timeline elapsed">
            <div className={`h-full rounded-full ${remaining < 0 && project.status === 'Ongoing' ? 'bg-destructive' : 'bg-brand'}`} style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-5 border-t pt-4">
            <div className="mb-1.5 flex justify-between text-sm">
              <span className="text-muted-foreground">Spent{budget > 0 && ' of budget'}</span>
              <span className={budgetPct > 100 ? 'font-semibold text-destructive' : 'font-semibold'}>
                {formatMoney(spent)}
                {budget > 0 && <span className="font-normal text-muted-foreground"> / {formatMoney(budget)}</span>}
              </span>
            </div>
            {budget > 0 ? (
              <>
                <Progress value={Math.min(100, budgetPct)} className={budgetPct > 100 ? 'h-2 [&>div]:bg-destructive' : 'h-2'} aria-label="Budget used" />
                <p className={`mt-1 text-xs ${budgetPct > 100 ? 'text-destructive' : 'text-muted-foreground'}`}>
                  {budgetPct > 100 ? `${formatMoney(spent - budget)} over budget` : `${budgetPct}% used · ${formatMoney(budget - spent)} left`}
                </p>
              </>
            ) : (
              <p className="text-xs text-muted-foreground">No budget set. Use Edit to add one.</p>
            )}
          </div>
        </section>
      </div>

      <section className="rounded-xl border bg-card text-card-foreground shadow-sm p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Tabs tabs={TABS} value={tab} onChange={setTab} label="Project sections" />
          {tab === 'Progress' && (
            <button type="button" className={buttonVariants()} onClick={() => setAdding(true)}>
              <Plus className="h-4 w-4" strokeWidth={3} /> Add entry
            </button>
          )}
        </div>

        {tab === 'Progress' ? (
          entries.length === 0 ? (
            <div className="flex flex-col items-center rounded-xl border-2 border-dashed border-border py-14 text-center text-muted-foreground">
              <ClipboardList className="mb-3 h-12 w-12 text-muted-foreground/50" strokeWidth={1.5} />
              <p className="font-medium text-foreground/80">No progress logged yet</p>
              <p className="mt-1 text-sm">Add a daily entry with notes and site photos.</p>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {entries.map((e) => (
                <li key={e.id}>
                  <Link
                    to={`/portfolio-management/${project.id}/entries/${e.id}`}
                    className="flex h-full overflow-hidden rounded-xl border border-border transition-all hover:-translate-y-0.5 hover:border-ongoing hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/30"
                  >
                    <span className="w-1.5 shrink-0 bg-ongoing" aria-hidden="true" />
                    <div className="min-w-0 flex-1 p-4">
                      <h3 className="text-sm font-bold uppercase text-foreground">{formatDate(e.date)}</h3>
                      <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{e.description}</p>
                      {e.photos.length > 0 && (
                        <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground"><ImageIcon className="h-3.5 w-3.5" /> {e.photos.length} photo{e.photos.length > 1 ? 's' : ''}</p>
                      )}
                    </div>
                    {e.photos[0] && <img src={e.photos[0]} alt="" className="h-auto w-20 shrink-0 object-cover" />}
                  </Link>
                </li>
              ))}
            </ul>
          )
        ) : (
          <>
            {tab === 'Costs' && <CostsPanel projectId={project.id} />}
            {tab === 'Crew' && <CrewPanel projectId={project.id} />}
            {tab === 'Materials' && <MaterialsPanel projectId={project.id} />}
            {tab === 'Files' && <FilesPanel projectId={project.id} />}
          </>
        )}
      </section>

      <ProjectFormModal open={editing} initial={project} onClose={() => setEditing(false)} onSubmit={saveProject} />
      <EntryFormModal open={adding} minDate={project.startDate} onClose={() => setAdding(false)} onSubmit={saveEntry} />
      <ConfirmDialog
        open={confirmDelete}
        title="Delete project?"
        message={`"${project.title}" will be permanently deleted along with ${entries.length} progress entr${entries.length === 1 ? 'y' : 'ies'}, ${allFiles.filter((f) => f.projectId === project.id).length} file(s)/folder(s) and ${allCosts.filter((c) => c.projectId === project.id).length} recorded expense(s). Assigned crew will be unassigned.`}
        confirmLabel="Delete project"
        onConfirm={deleteProject}
        onCancel={() => setConfirmDelete(false)}
      />
    </AppShell>
  );
}
