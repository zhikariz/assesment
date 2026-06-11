import { useState } from 'react';
import { Toaster } from '~/components/ui/sonner';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs';
import { LayoutDashboard, List } from 'lucide-react';
import { useTasks } from '~/hooks/useTasks';
import { TaskList } from '~/components/TaskList';
import { KanbanBoard } from '~/components/KanbanBoard';
import { TaskForm } from '~/components/TaskForm';
import { AuditLogModal } from '~/components/AuditLogModal';
import { type Task } from '~/lib/types';

export default function Home() {
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const { tasks, isLoading, createTask, deleteTask } = useTasks();

  const handleCreate = async (data: { title: string; description?: string }) => {
    try {
      await createTask.mutateAsync(data);
      toast.success('Task created');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTask.mutateAsync(id);
      toast.success('Task deleted');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-stone-100">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-10">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-neutral-900 flex items-center justify-center">
              <LayoutDashboard className="h-4 w-4 text-white" />
            </div>
            <span className="font-semibold text-neutral-900 tracking-tight">Task Manager</span>
          </div>
          <TaskForm onSubmit={handleCreate} isLoading={createTask.isPending} />
        </div>
      </header>

      {/* Content */}
      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6">
        <Tabs defaultValue="kanban">
          <TabsList className="mb-5 bg-white border border-neutral-200 shadow-none h-9 p-1">
            <TabsTrigger value="kanban" className="gap-1.5 text-xs h-7 data-[state=active]:bg-neutral-900 data-[state=active]:text-white data-[state=active]:shadow-none">
              <LayoutDashboard className="h-3.5 w-3.5" />
              Kanban
            </TabsTrigger>
            <TabsTrigger value="list" className="gap-1.5 text-xs h-7 data-[state=active]:bg-neutral-900 data-[state=active]:text-white data-[state=active]:shadow-none">
              <List className="h-3.5 w-3.5" />
              List
            </TabsTrigger>
          </TabsList>

          <TabsContent value="kanban" className="mt-0">
            <KanbanBoard
              tasks={tasks}
              isLoading={isLoading}
              onViewLogs={setSelectedTask}
              onDelete={handleDelete}
            />
          </TabsContent>

          <TabsContent value="list" className="mt-0">
            <div className="max-w-2xl">
              <TaskList
                tasks={tasks}
                isLoading={isLoading}
                onViewLogs={setSelectedTask}
                onDelete={handleDelete}
              />
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <AuditLogModal
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
      />
      <Toaster />
    </div>
  );
}
