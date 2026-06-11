import prisma from '../../db/prisma';
import type { AuditLog } from '@prisma/client';
import type { CreateAuditLogDto } from './audit-log.types';

export class AuditLogRepository {
  async findByTaskId(taskId: string): Promise<AuditLog[]> {
    return prisma.auditLog.findMany({
      where: { task_id: taskId },
      orderBy: { changed_at: 'asc' },
    });
  }

  async create(dto: CreateAuditLogDto): Promise<AuditLog> {
    return prisma.auditLog.create({ data: dto });
  }
}
