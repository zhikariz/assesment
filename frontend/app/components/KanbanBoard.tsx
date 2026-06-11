import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  useSensor,
  useSensors,
  PointerSensor,
  useDroppable,
  useDraggable,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '~/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import { Button } from '~/components/ui/button';
import { Skeleton } from '~/components/ui/skeleton';
import { type Task, type TaskStatus, STATUS_ORDER, STATUS_LABELS, ACTORS } from '~/lib/types';
import { TaskCard } from './TaskCard';
import { useStatusUpdate } from '~/hooks/useStatusUpdate';
import { toast } from 'sonner';

const COLUMN_ACCENT: Record<TaskStatus, string> = {
  to_do:       'border-l-slate-400',
  pending:     'border-l-amber-400',
  in_progress: 'border-l-blue-500',
  done:        'border-l-emerald-500',
};

const COUNT_COLOR: Record<TaskStatus, string> = {
  to_do:       'bg-slate-100 text-slate-600',
  pending:     'bg-amber-100 text-amber-700',
  in_progress: 'bg-blue-100 text-blue-700',
  done:        'bg-emerald-100 text-emerald-700',
};

const OVER_RING: Record<TaskStatus, string> = {
  to_do:       'ring-2 ring-slate-300',
  pending:     'ring-2 ring-amber-300',
  in_progress: 'ring-2 ring-blue-300',
  done:        'ring-2 ring-emerald-300',
};

// ─── Droppable column body ────────────────────────────────────────────────────

interface DroppableBodyProps {
  status: TaskStatus;
  isValidTarget: boolean;
  children: React.ReactNode;
}

function DroppableBody({ status, isValidTarget, children }: DroppableBodyProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const ring = isOver && isValidTarget ? OVER_RING[status] : '';
  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col gap-2 p-3 overflow-y-auto max-h-[calc(100vh-280px)] rounded-b-xl transition-shadow duration-150 ${ring}`}
    >
      {children}
    </div>
  );
}

// ─── Draggable card wrapper ───────────────────────────────────────────────────

interface DraggableCardProps {
  task: Task;
  isDragActive: boolean;
  onViewLogs: (task: Task) => void;
  onDelete: (id: string) => void;
}

function DraggableCard({ task, isDragActive, onViewLogs, onDelete }: DraggableCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  });

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0 : 1,
    cursor: isDragActive ? 'grabbing' : 'grab',
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <TaskCard
        task={task}
        compact
        onViewLogs={onViewLogs}
        onDelete={onDelete}
      />
    </div>
  );
}

// ─── Main board ──────────────────────────────────────────────────────────────

interface KanbanBoardProps {
  tasks: Task[];
  isLoading: boolean;
  onViewLogs: (task: Task) => void;
  onDelete: (id: string) => void;
}

export function KanbanBoard({ tasks, isLoading, onViewLogs, onDelete }: KanbanBoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [pendingMove, setPendingMove] = useState<{ task: Task; toStatus: TaskStatus } | null>(null);
  const [selectedActor, setSelectedActor] = useState('');
  const statusUpdate = useStatusUpdate();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const grouped = STATUS_ORDER.reduce<Record<string, Task[]>>((acc, status) => {
    acc[status] = tasks.filter((t) => t.status === status);
    return acc;
  }, {});

  // Which column is a valid drop target for the currently dragged card?
  const validTarget: TaskStatus | null = activeTask
    ? STATUS_ORDER[STATUS_ORDER.indexOf(activeTask.status) + 1] ?? null
    : null;

  function handleDragStart(event: DragStartEvent) {
    const task = event.active.data.current?.task as Task;
    setActiveTask(task ?? null);
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveTask(null);
    const task = event.active.data.current?.task as Task | undefined;
    const toStatus = event.over?.id as TaskStatus | undefined;
    if (!task || !toStatus || toStatus === task.status) return;

    const currentIndex = STATUS_ORDER.indexOf(task.status);
    const newIndex = STATUS_ORDER.indexOf(toStatus);
    if (newIndex !== currentIndex + 1) {
      toast.error('Tasks can only advance one step at a time');
      return;
    }

    setPendingMove({ task, toStatus });
  }

  async function handleConfirmMove() {
    if (!pendingMove || !selectedActor) return;
    try {
      await statusUpdate.mutateAsync({
        id: pendingMove.task.id,
        status: pendingMove.toStatus,
        actor: selectedActor,
      });
      toast.success(`Moved to "${STATUS_LABELS[pendingMove.toStatus]}"`);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setPendingMove(null);
      setSelectedActor('');
    }
  }

  return (
    <>
      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="overflow-x-auto pb-4 -mx-4 px-4">
          <div className="flex gap-4 min-w-max">
            {STATUS_ORDER.map((status) => (
              <div
                key={status}
                className={`flex flex-col w-72 bg-white rounded-xl shadow-sm border border-neutral-200 border-l-4 ${COLUMN_ACCENT[status]}`}
              >
                {/* Column header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100">
                  <span className="text-sm font-semibold text-neutral-700 tracking-tight">
                    {STATUS_LABELS[status]}
                  </span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${COUNT_COLOR[status]}`}>
                    {isLoading ? '–' : grouped[status].length}
                  </span>
                </div>

                {/* Column body (droppable) */}
                <DroppableBody
                  status={status}
                  isValidTarget={status === validTarget}
                >
                  {isLoading ? (
                    <>
                      <Skeleton className="h-20 w-full rounded-lg" />
                      <Skeleton className="h-20 w-full rounded-lg" />
                      <Skeleton className="h-20 w-full rounded-lg" />
                    </>
                  ) : grouped[status].length === 0 ? (
                    <div className="flex items-center justify-center py-10">
                      <p className="text-xs text-neutral-400">No tasks</p>
                    </div>
                  ) : (
                    grouped[status].map((task) => (
                      <DraggableCard
                        key={task.id}
                        task={task}
                        isDragActive={!!activeTask}
                        onViewLogs={onViewLogs}
                        onDelete={onDelete}
                      />
                    ))
                  )}
                </DroppableBody>
              </div>
            ))}
          </div>
        </div>

        {/* Drag overlay — floating card while dragging */}
        <DragOverlay dropAnimation={null}>
          {activeTask ? (
            <div className="rotate-1 opacity-95 shadow-xl w-72">
              <TaskCard
                task={activeTask}
                compact
                onViewLogs={() => {}}
                onDelete={() => {}}
              />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Actor selection dialog — shown on valid drop */}
      <Dialog
        open={!!pendingMove}
        onOpenChange={(open) => {
          if (!open) { setPendingMove(null); setSelectedActor(''); }
        }}
      >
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
                  <SelectItem key={actor} value={actor}>{actor}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => { setPendingMove(null); setSelectedActor(''); }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleConfirmMove}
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
