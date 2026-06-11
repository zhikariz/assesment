import { Badge } from '~/components/ui/badge';
import { type TaskStatus, STATUS_LABELS } from '~/lib/types';

const STATUS_COLORS: Record<TaskStatus, string> = {
  to_do: 'bg-slate-100 text-slate-700 hover:bg-slate-100',
  pending: 'bg-amber-100 text-amber-700 hover:bg-amber-100',
  in_progress: 'bg-blue-100 text-blue-700 hover:bg-blue-100',
  done: 'bg-green-100 text-green-700 hover:bg-green-100',
};

interface StatusBadgeProps {
  status: TaskStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <Badge className={STATUS_COLORS[status]}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}
