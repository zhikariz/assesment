import { useState } from 'react';
import { Button } from '~/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '~/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '~/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Trash2, ScrollText, ArrowRight } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { type Task, STATUS_ORDER, STATUS_LABELS, ACTORS } from '~/lib/types';
import { useStatusUpdate } from '~/hooks/useStatusUpdate';
import { toast } from 'sonner';

interface TaskCardProps {
  task: Task;
  compact?: boolean;
  onViewLogs: (task: Task) => void;
  onDelete: (id: string) => void;
}

export function TaskCard({ task, compact = false, onViewLogs, onDelete }: TaskCardProps) {
  const [actorDialogOpen, setActorDialogOpen] = useState(false);
  const [selectedActor, setSelectedActor] = useState<string>('');
  const statusUpdate = useStatusUpdate();

  const currentIndex = STATUS_ORDER.indexOf(task.status);
  const nextStatus = currentIndex < STATUS_ORDER.length - 1
    ? STATUS_ORDER[currentIndex + 1]
    : null;

  const handleAdvanceStatus = async () => {
    if (!nextStatus || !selectedActor) return;
    try {
      await statusUpdate.mutateAsync({ id: task.id, status: nextStatus, actor: selectedActor });
      toast.success(`Moved to "${STATUS_LABELS[nextStatus]}"`);
      setActorDialogOpen(false);
      setSelectedActor('');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <Card className={`shadow-none border border-neutral-200 hover:border-neutral-300 hover:shadow-sm transition-all duration-150 ${compact ? 'rounded-lg' : ''}`}>
        <CardHeader className={compact ? 'px-3 pt-3 pb-1' : 'pb-2'}>
          <div className="flex items-start justify-between gap-2">
            <CardTitle className={`font-semibold leading-snug ${compact ? 'text-sm' : 'text-base'}`}>
              {task.title}
            </CardTitle>
            {!compact && <StatusBadge status={task.status} />}
          </div>
        </CardHeader>
        <CardContent className={compact ? 'px-3 pb-3 pt-0' : ''}>
          {task.description && (
            <p className={`text-muted-foreground mb-3 ${compact ? 'text-xs truncate' : 'text-sm mb-4'}`}>
              {task.description}
            </p>
          )}
          <div className="flex items-center gap-1">
            {nextStatus && (
              <Button
                size="sm"
                variant="outline"
                className={`gap-1 ${compact ? 'h-7 text-xs px-2' : ''}`}
                onClick={() => setActorDialogOpen(true)}
                disabled={statusUpdate.isPending}
              >
                <ArrowRight className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
                {STATUS_LABELS[nextStatus]}
              </Button>
            )}
            <div className="ml-auto flex items-center gap-1">
              <Button
                size="sm"
                variant="ghost"
                className={`text-muted-foreground hover:text-foreground ${compact ? 'h-7 w-7 p-0' : 'px-2'}`}
                onClick={() => onViewLogs(task)}
                title="View audit logs"
              >
                <ScrollText className="h-4 w-4" />
              </Button>
              {task._count.audit_logs === 0 && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      size="sm"
                      variant="ghost"
                      className={`text-muted-foreground hover:text-destructive ${compact ? 'h-7 w-7 p-0' : 'px-2'}`}
                      title="Delete task"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete task?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => onDelete(task.id)}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={actorDialogOpen} onOpenChange={setActorDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Who is making this change?</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Select value={selectedActor} onValueChange={setSelectedActor}>
              <SelectTrigger>
                <SelectValue placeholder="Select actor" />
              </SelectTrigger>
              <SelectContent>
                {ACTORS.map((actor) => (
                  <SelectItem key={actor} value={actor}>
                    {actor}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setActorDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleAdvanceStatus}
                disabled={!selectedActor || statusUpdate.isPending}
              >
                {statusUpdate.isPending ? 'Moving...' : 'Confirm'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
