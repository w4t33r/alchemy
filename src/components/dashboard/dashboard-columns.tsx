"use client";

import type { ColumnDef } from "@tanstack/react-table";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Circle,
  Minus,
  MoreHorizontal,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  formatRelativeTime,
  getPriorityColor,
  getStatusDotColor,
} from "@/lib/ticket-utils";
import type { Ticket, TicketStatus } from "@/lib/tickets";
import { PRIORITIES, STATUSES } from "@/lib/tickets";

function PriorityIcon({ priority }: { priority: string }) {
  const colorClass = getPriorityColor(priority as Ticket["priority"]);
  switch (priority) {
    case "critical":
      return <AlertTriangle className={`h-3.5 w-3.5 ${colorClass}`} />;
    case "high":
      return <ArrowUp className={`h-3.5 w-3.5 ${colorClass}`} />;
    case "low":
      return <ArrowDown className={`h-3.5 w-3.5 ${colorClass}`} />;
    default:
      return <Minus className={`h-3.5 w-3.5 ${colorClass}`} />;
  }
}

export function createDashboardColumns(actions: {
  onRowClick: (ticket: Ticket) => void;
  onUpdateStatus: (id: string, status: TicketStatus) => void;
  onDelete: (id: string) => void;
}): ColumnDef<Ticket>[] {
  return [
    {
      accessorKey: "id",
      header: "ID",
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.original.id}
        </span>
      ),
      size: 90,
      enableSorting: false,
    },
    {
      accessorKey: "title",
      header: "Subject",
      cell: ({ row }) => (
        <button
          type="button"
          className="text-left font-medium hover:underline text-sm"
          onClick={() => actions.onRowClick(row.original)}
        >
          {row.original.title}
        </button>
      ),
    },
    {
      accessorKey: "requester",
      header: "Requester",
      cell: ({ row }) => {
        const requester = row.original.requester;
        return (
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarFallback className="text-[10px]">
                {requester.avatar}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm">{requester.name}</span>
          </div>
        );
      },
      enableSorting: false,
    },
    {
      accessorKey: "assignee",
      header: "Assignee",
      cell: ({ row }) => {
        const assignee = row.original.assignee;
        if (!assignee) {
          return (
            <span className="text-xs text-muted-foreground italic">
              Unassigned
            </span>
          );
        }
        return (
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarFallback className="text-[10px]">
                {assignee.avatar}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm">{assignee.name}</span>
          </div>
        );
      },
      enableSorting: false,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.original.status;
        const label = STATUSES.find((s) => s.value === status)?.label;
        return (
          <div className="flex items-center gap-1.5">
            <Circle
              className={`h-2 w-2 fill-current ${getStatusDotColor(status)}`}
            />
            <span className="text-sm">{label}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "priority",
      header: "Priority",
      cell: ({ row }) => {
        const priority = row.original.priority;
        const label = PRIORITIES.find((p) => p.value === priority)?.label;
        return (
          <div className="flex items-center gap-1.5">
            <PriorityIcon priority={priority} />
            <span className="text-sm">{label}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "updatedAt",
      header: "Last Updated",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {formatRelativeTime(row.original.updatedAt)}
        </span>
      ),
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const ticket = row.original;
        return (
          <div className="text-right">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => actions.onRowClick(ticket)}>
                  View Details
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() =>
                    actions.onUpdateStatus(ticket.id, "in-progress")
                  }
                  disabled={ticket.status === "in-progress"}
                >
                  Mark In Progress
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => actions.onUpdateStatus(ticket.id, "resolved")}
                  disabled={ticket.status === "resolved"}
                >
                  Mark Resolved
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => actions.onUpdateStatus(ticket.id, "closed")}
                >
                  Close
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => actions.onDelete(ticket.id)}
                  className="text-destructive"
                >
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
      enableSorting: false,
    },
  ];
}
