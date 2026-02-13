import type { User } from "./users";

export type TicketStatus = "open" | "in-progress" | "resolved" | "closed";
export type TicketPriority = "low" | "medium" | "high" | "critical";
export type TicketCategory = "bug" | "feature" | "support" | "question";

export type ActivityType =
  | "comment"
  | "status_change"
  | "priority_change"
  | "assignment"
  | "note"
  | "created";

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: TicketCategory;
  requester: User;
  assignee: User | null;
  product?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityEntry {
  id: string;
  ticketId: string;
  type: ActivityType;
  author: User;
  createdAt: string;
  oldValue?: string;
  newValue?: string;
  content?: string;
  isInternal: boolean;
}

export const STATUSES: { value: TicketStatus; label: string }[] = [
  { value: "open", label: "Open" },
  { value: "in-progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

export const PRIORITIES: { value: TicketPriority; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "critical", label: "Critical" },
];

export const CATEGORIES: { value: TicketCategory; label: string }[] = [
  { value: "bug", label: "Bug" },
  { value: "feature", label: "Feature Request" },
  { value: "support", label: "Support" },
  { value: "question", label: "Question" },
];
