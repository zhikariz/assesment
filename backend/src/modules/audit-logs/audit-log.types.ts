export type { AuditLog, TaskStatus } from '@prisma/client';

export interface CreateAuditLogDto {
  task_id: string;
  actor: string;
  from_status: import('@prisma/client').TaskStatus;
  to_status: import('@prisma/client').TaskStatus;
}
