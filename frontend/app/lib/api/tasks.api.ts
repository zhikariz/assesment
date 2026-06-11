import api from './axios';
import { type Task, type TaskStatus } from '../types';

export const getTasks = async (): Promise<Task[]> => {
  const { data } = await api.get('/tasks');
  return data.data;
};

export const createTask = async (payload: {
  title: string;
  description?: string;
}): Promise<Task> => {
  const { data } = await api.post('/tasks', payload);
  return data.data;
};

export const updateTaskStatus = async (
  id: string,
  status: TaskStatus,
  actor: string
): Promise<Task> => {
  const { data } = await api.put(`/tasks/${id}/status`, { status, actor });
  return data.data;
};

export const deleteTask = async (id: string): Promise<void> => {
  await api.delete(`/tasks/${id}`);
};
