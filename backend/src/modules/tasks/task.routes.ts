import { Router } from 'express';
import { TaskRepository } from './task.repository';
import { TaskService } from './task.service';
import { TaskController } from './task.controller';
import { AuditLogRepository } from '../audit-logs/audit-log.repository';
import { AuditLogService } from '../audit-logs/audit-log.service';

const router = Router();

const taskRepo = new TaskRepository();
const auditLogRepo = new AuditLogRepository();
const auditLogService = new AuditLogService(auditLogRepo);
const taskService = new TaskService(taskRepo, auditLogService);
const controller = new TaskController(taskService, auditLogService);

router.get('/', controller.getAll);
router.post('/', controller.create);
router.put('/:id/status', controller.updateStatus);
router.delete('/:id', controller.delete);
router.get('/:id/audit-logs', controller.getAuditLogs);

export default router;
