import { Badge } from "@/components/ui/badge";
import { getStatusBadgeVariant } from "@/lib/ticket-utils";
import type { TicketStatus } from "@/lib/tickets";
import { STATUSES } from "@/lib/tickets";

interface StatusBadgeProps {
  status: TicketStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <Badge
      variant={getStatusBadgeVariant(status)}
      className={
        status === "resolved" ? "text-green-700 dark:text-green-400" : ""
      }
    >
      {STATUSES.find((s) => s.value === status)?.label}
    </Badge>
  );
}
