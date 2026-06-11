import { useQuery } from '@tanstack/react-query';
import { getAuditLogs } from '~/lib/api/audit-logs.api';

export function useAuditLogs(taskId: string | null) {
  return useQuery({
    queryKey: ['audit-logs', taskId],
    queryFn: () => getAuditLogs(taskId!),
    enabled: !!taskId,
  });
}
