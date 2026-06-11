import api from './axios';
import { type AuditLog } from '../types';

export const getAuditLogs = async (taskId: string): Promise<AuditLog[]> => {
  const { data } = await api.get(`/tasks/${taskId}/audit-logs`);
  return data.data;
};
