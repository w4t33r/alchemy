"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatRelativeTime, getPriorityColor } from "@/lib/ticket-utils";
import type { Ticket } from "@/lib/tickets";
import { PRIORITIES } from "@/lib/tickets";

export function createClosedColumns(actions: {
  onRowClick: (ticket: Ticket) => void;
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
        if (!requester)
          return <span className="text-sm text-muted-foreground">-</span>;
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
      accessorKey: "priority",
      header: "Priority",
      cell: ({ row }) => {
        const priority = row.original.priority;
        const label = PRIORITIES.find((p) => p.value === priority)?.label;
        return (
          <span className={`text-sm ${getPriorityColor(priority)}`}>
            {label}
          </span>
        );
      },
    },
    {
      accessorKey: "updatedAt",
      header: "Closed",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {formatRelativeTime(row.original.updatedAt)}
        </span>
      ),
    },
  ];
}
