import { Badge } from "@/components/ui/badge";
import { getPriorityBadgeVariant } from "@/lib/ticket-utils";
import type { TicketPriority } from "@/lib/tickets";
import { PRIORITIES } from "@/lib/tickets";

interface PriorityBadgeProps {
  priority: TicketPriority;
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  return (
    <Badge
      variant={getPriorityBadgeVariant(priority)}
      className={
        priority === "high"
          ? "bg-orange-500 text-white hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700"
          : ""
      }
    >
      {PRIORITIES.find((p) => p.value === priority)?.label}
    </Badge>
  );
}
