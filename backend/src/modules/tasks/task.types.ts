export type { Task, TaskStatus } from '@prisma/client';

export const STATUS_ORDER = ['to_do', 'pending', 'in_progress', 'done'] as const;

export interface CreateTaskDto {
  title: string;
  description?: string;
}
