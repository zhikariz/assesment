import { AuditLogRepository } from './audit-log.repository';
import { AuditLog, CreateAuditLogDto } from './audit-log.types';

export class AuditLogService {
  constructor(private repo: AuditLogRepository) {}

  async create(dto: CreateAuditLogDto): Promise<AuditLog> {
    return this.repo.create(dto);
  }

  async findByTaskId(taskId: string): Promise<AuditLog[]> {
    return this.repo.findByTaskId(taskId);
  }
}
