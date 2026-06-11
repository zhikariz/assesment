import { Request, Response } from 'express';
import { TaskService } from './task.service';
import { AuditLogService } from '../audit-logs/audit-log.service';

export class TaskController {
  constructor(
    private taskService: TaskService,
    private auditLogService: AuditLogService
  ) {}

  getAll = async (req: Request, res: Response): Promise<void> => {
    try {
      const tasks = await this.taskService.findAll();
      res.json({ data: tasks });
    } catch (err) {

      res.status(500).json({ error: 'Internal server error' });
    }
  };

  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const { title, description } = req.body;
      if (!title?.trim()) {
        res.status(400).json({ error: 'Title is required' });
        return;
      }
      const task = await this.taskService.create({ title: title.trim(), description });
      res.status(201).json({ data: task });
    } catch (err) {

      res.status(500).json({ error: 'Internal server error' });
    }
  };

  updateStatus = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { status, actor } = req.body;
      if (!status || !actor) {
        res.status(400).json({ error: 'status and actor are required' });
        return;
      }
      const task = await this.taskService.updateStatus(id, status, actor);
      res.json({ data: task });
    } catch (err: any) {
      res.status(err.status ?? 500).json({ error: err.message });
    }
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      await this.taskService.delete(id);
      res.status(204).send();
    } catch (err: any) {
      res.status(err.status ?? 500).json({ error: err.message });
    }
  };

  getAuditLogs = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const logs = await this.auditLogService.findByTaskId(id);
      res.json({ data: logs });
    } catch {
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}
