import type { ProjectStatus } from '../../lib/models';

export default function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${status === 'Ongoing' ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300' : 'bg-green-100 text-green-800 dark:bg-green-500/15 dark:text-green-300'}`}>{status}</span>
  );
}
