import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateTaskStatus } from '~/lib/api/tasks.api';
import { type TaskStatus } from '~/lib/types';

export function useStatusUpdate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status, actor }: { id: string; status: TaskStatus; actor: string }) =>
      updateTaskStatus(id, status, actor),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['audit-logs', variables.id] });
    },
  });
}
