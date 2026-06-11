import { Skeleton } from '~/components/ui/skeleton';
import { TaskCard } from './TaskCard';
import { type Task } from '~/lib/types';

interface TaskListProps {
  tasks: Task[];
  isLoading: boolean;
  onViewLogs: (task: Task) => void;
  onDelete: (id: string) => void;
}

export function TaskList({ tasks, isLoading, onViewLogs, onDelete }: TaskListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-28 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (!tasks.length) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <p className="text-sm">No tasks yet. Create one to get started.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onViewLogs={onViewLogs}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
