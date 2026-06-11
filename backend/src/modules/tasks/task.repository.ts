import prisma from '../../db/prisma';
import type { Task, TaskStatus } from '@prisma/client';
import type { CreateTaskDto } from './task.types';

export type TaskWithCount = Task & { _count: { audit_logs: number } };

export class TaskRepository {
  async findAll(): Promise<TaskWithCount[]> {
    return prisma.task.findMany({
      orderBy: { created_at: 'desc' },
      include: { _count: { select: { audit_logs: true } } },
    });
  }

  async findById(id: string): Promise<Task | null> {
    return prisma.task.findUnique({ where: { id } });
  }

  async create(dto: CreateTaskDto): Promise<Task> {
    return prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description ?? null,
      },
    });
  }

  async updateStatus(id: string, status: TaskStatus): Promise<Task> {
    return prisma.task.update({
      where: { id },
      data: { status },
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.task.delete({ where: { id } });
  }
}
