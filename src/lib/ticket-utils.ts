import type { ActivityType, TicketPriority, TicketStatus } from "./tickets";

export function getStatusBadgeVariant(status: TicketStatus) {
  switch (status) {
    case "open":
      return "default";
    case "in-progress":
      return "secondary";
    case "resolved":
      return "outline";
    case "closed":
      return "destructive";
    default:
      return "default";
  }
}

export function getPriorityBadgeVariant(priority: TicketPriority) {
  switch (priority) {
    case "low":
      return "outline";
    case "medium":
      return "secondary";
    case "high":
      return "default";
    case "critical":
      return "destructive";
    default:
      return "default";
  }
}

export function getStatusColor(status: TicketStatus) {
  switch (status) {
    case "open":
      return "bg-blue-500";
    case "in-progress":
      return "bg-yellow-500";
    case "resolved":
      return "bg-green-500";
    case "closed":
      return "bg-gray-500";
    default:
      return "bg-gray-500";
  }
}

export function getStatusDotColor(status: TicketStatus) {
  switch (status) {
    case "open":
      return "text-blue-500";
    case "in-progress":
      return "text-yellow-500";
    case "resolved":
      return "text-green-500";
    case "closed":
      return "text-gray-400";
    default:
      return "text-gray-400";
  }
}

export function getPriorityIcon(priority: TicketPriority) {
  switch (priority) {
    case "critical":
      return "AlertTriangle";
    case "high":
      return "ArrowUp";
    case "medium":
      return "Minus";
    case "low":
      return "ArrowDown";
    default:
      return "Minus";
  }
}

export function getPriorityColor(priority: TicketPriority) {
  switch (priority) {
    case "critical":
      return "text-red-500";
    case "high":
      return "text-orange-500";
    case "medium":
      return "text-yellow-500";
    case "low":
      return "text-blue-400";
    default:
      return "text-muted-foreground";
  }
}

export function formatDate(
  date: string | Date | undefined | null,
  style: "short" | "long" = "short",
) {
  if (!date) return "—";

  const parsed = new Date(date);

  if (isNaN(parsed.getTime())) return "—";

  if (style === "long") {
    return new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(parsed);
  }

  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatRelativeTime(date: string): string {
  const now = Date.now();
  const then = new Date(date).getTime();
  const diffMs = now - then;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHr / 24);

  if (diffSec < 60) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDays < 30) return `${diffDays}d ago`;
  return formatDate(date);
}

export function getActivityIcon(type: ActivityType): string {
  switch (type) {
    case "comment":
      return "MessageSquare";
    case "status_change":
      return "RefreshCw";
    case "priority_change":
      return "ArrowUpDown";
    case "assignment":
      return "UserPlus";
    case "note":
      return "StickyNote";
    case "created":
      return "Plus";
    default:
      return "Activity";
  }
}

export function getActivityDescription(
  type: ActivityType,
  authorName: string,
  oldValue?: string,
  newValue?: string,
): string {
  switch (type) {
    case "comment":
      return `${authorName} commented`;
    case "status_change":
      return `${authorName} changed status from ${oldValue} to ${newValue}`;
    case "priority_change":
      return `${authorName} changed priority from ${oldValue} to ${newValue}`;
    case "assignment":
      return oldValue
        ? `${authorName} reassigned to ${newValue}`
        : `${authorName} assigned to ${newValue}`;
    case "note":
      return `${authorName} added an internal note`;
    case "created":
      return `${authorName} created this ticket`;
    default:
      return `${authorName} performed an action`;
  }
}
