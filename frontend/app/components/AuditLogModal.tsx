import { Dialog, DialogContent, DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table';
import { Skeleton } from '~/components/ui/skeleton';
import { useAuditLogs } from '~/hooks/useAuditLogs';
import { STATUS_LABELS, type Task } from '~/lib/types';

interface AuditLogModalProps {
  task: Task | null;
  onClose: () => void;
}

export function AuditLogModal({ task, onClose }: AuditLogModalProps) {
  const { data: logs, isLoading } = useAuditLogs(task?.id ?? null);

  return (
    <Dialog open={!!task} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Audit Log — {task?.title}</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : !logs?.length ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            No status changes yet.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Actor</TableHead>
                <TableHead>From</TableHead>
                <TableHead>To</TableHead>
                <TableHead>When</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-medium">{log.actor}</TableCell>
                  <TableCell>{STATUS_LABELS[log.from_status]}</TableCell>
                  <TableCell>{STATUS_LABELS[log.to_status]}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {new Date(log.changed_at).toLocaleString('id-ID')}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </DialogContent>
    </Dialog>
  );
}
