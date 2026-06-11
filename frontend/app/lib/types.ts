export type TaskStatus = 'to_do' | 'pending' | 'in_progress' | 'done';

export const STATUS_ORDER: TaskStatus[] = ['to_do', 'pending', 'in_progress', 'done'];

export const STATUS_LABELS: Record<TaskStatus, string> = {
  to_do: 'To Do',
  pending: 'Pending',
  in_progress: 'In Progress',
  done: 'Done',
};

export const ACTORS = ['helmi', 'john', 'jane', 'budi', 'siti', 'adi'] as const;
export type Actor = typeof ACTORS[number];

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  created_at: string;
  updated_at: string;
  _count: { audit_logs: number };
}

export interface AuditLog {
  id: string;
  task_id: string;
  actor: string;
  from_status: TaskStatus;
  to_status: TaskStatus;
  changed_at: string;
}
