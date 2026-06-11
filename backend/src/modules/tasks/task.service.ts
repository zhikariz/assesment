import { TaskRepository } from './task.repository';
import { AuditLogService } from '../audit-logs/audit-log.service';
import { Task, TaskStatus, CreateTaskDto, STATUS_ORDER } from './task.types';

function createError(message: string, status: number): Error {
  return Object.assign(new Error(message), { status });
}

export class TaskService {
  constructor(
    private taskRepo: TaskRepository,
    private auditLogService: AuditLogService
  ) {}

  async findAll(): Promise<Task[]> {
    return this.taskRepo.findAll();
  }

  async create(dto: CreateTaskDto): Promise<Task> {
    return this.taskRepo.create(dto);
  }

  async updateStatus(id: string, newStatus: TaskStatus, actor: string): Promise<Task> {
    const task = await this.taskRepo.findById(id);
    if (!task) throw createError('Task not found', 404);

    if (task.status === newStatus) return task;

    const currentIndex = STATUS_ORDER.indexOf(task.status);
    const newIndex = STATUS_ORDER.indexOf(newStatus);

    if (newIndex !== currentIndex + 1) {
      throw createError(
        `Invalid status transition from ${task.status} to ${newStatus}`,
        400
      );
    }

    const updated = await this.taskRepo.updateStatus(id, newStatus);

    await this.auditLogService.create({
      task_id: id,
      actor,
      from_status: task.status,
      to_status: newStatus,
    });

    return updated;
  }

  async delete(id: string): Promise<void> {
    const task = await this.taskRepo.findById(id);
    if (!task) throw createError('Task not found', 404);

    try {
      await this.taskRepo.delete(id);
    } catch (err: any) {
      if (err.code === 'P2003') {
        throw createError('Cannot delete task with existing audit logs', 409);
      }
      throw err;
    }
  }
}
