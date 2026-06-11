import { TaskService } from '../task.service';
import { TaskRepository } from '../task.repository';
import { AuditLogService } from '../../audit-logs/audit-log.service';
import { Task } from '../task.types';

const mockTask: Task = {
  id: 'test-uuid',
  title: 'Test Task',
  description: null,
  status: 'to_do',
  created_at: new Date(),
  updated_at: new Date(),
};

const mockTaskRepo = {
  findAll: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  updateStatus: jest.fn(),
  delete: jest.fn(),
} as unknown as jest.Mocked<TaskRepository>;

const mockAuditLogService = {
  create: jest.fn(),
  findByTaskId: jest.fn(),
} as unknown as jest.Mocked<AuditLogService>;

describe('TaskService.updateStatus', () => {
  let service: TaskService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new TaskService(mockTaskRepo, mockAuditLogService);
  });

  it('updates status and creates audit log for valid transition (to_do → pending)', async () => {
    mockTaskRepo.findById.mockResolvedValue({ ...mockTask, status: 'to_do' });
    mockTaskRepo.updateStatus.mockResolvedValue({ ...mockTask, status: 'pending' });
    mockAuditLogService.create.mockResolvedValue({} as any);

    const result = await service.updateStatus('test-uuid', 'pending', 'helmi');

    expect(mockTaskRepo.updateStatus).toHaveBeenCalledWith('test-uuid', 'pending');
    expect(mockAuditLogService.create).toHaveBeenCalledWith({
      task_id: 'test-uuid',
      actor: 'helmi',
      from_status: 'to_do',
      to_status: 'pending',
    });
    expect(result.status).toBe('pending');
  });

  it('throws 400 for invalid transition (in_progress → to_do)', async () => {
    mockTaskRepo.findById.mockResolvedValue({ ...mockTask, status: 'in_progress' });

    await expect(service.updateStatus('test-uuid', 'to_do', 'helmi'))
      .rejects.toMatchObject({ message: 'Invalid status transition from in_progress to to_do', status: 400 });
  });

  it('throws 400 for skipping status (to_do → in_progress)', async () => {
    mockTaskRepo.findById.mockResolvedValue({ ...mockTask, status: 'to_do' });

    await expect(service.updateStatus('test-uuid', 'in_progress', 'helmi'))
      .rejects.toMatchObject({ status: 400 });
  });

  it('returns task without creating audit log for idempotent update (same status)', async () => {
    mockTaskRepo.findById.mockResolvedValue({ ...mockTask, status: 'pending' });

    const result = await service.updateStatus('test-uuid', 'pending', 'helmi');

    expect(mockTaskRepo.updateStatus).not.toHaveBeenCalled();
    expect(mockAuditLogService.create).not.toHaveBeenCalled();
    expect(result.status).toBe('pending');
  });

  it('throws 404 when task not found', async () => {
    mockTaskRepo.findById.mockResolvedValue(null);

    await expect(service.updateStatus('non-existent', 'pending', 'helmi'))
      .rejects.toMatchObject({ message: 'Task not found', status: 404 });
  });
});
