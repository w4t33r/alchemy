"use client";

import { Circle, Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  formatRelativeTime,
  getPriorityColor,
  getStatusDotColor,
} from "@/lib/ticket-utils";
import type { Ticket } from "@/lib/tickets";
import { STATUSES } from "@/lib/tickets";
import { cn } from "@/lib/utils";

interface TicketListPanelProps {
  tickets: Ticket[];
  selectedId: string | null;
  onSelect: (ticket: Ticket) => void;
}

export function TicketListPanel({
  tickets,
  selectedId,
  onSelect,
}: TicketListPanelProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = tickets.filter((t) => {
    const matchesSearch =
      !search ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.id.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="w-full lg:w-96 lg:border-r flex flex-col bg-background">
      {/* Search + Filter */}
      <div className="p-3 border-b space-y-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search assigned tickets..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="h-8 text-xs">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {STATUSES.filter((s) => s.value !== "closed").map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Ticket list */}
      <ScrollArea className="flex-1">
        {filtered.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted-foreground">
            No matching tickets.
          </div>
        ) : (
          <div className="divide-y">
            {filtered.map((ticket) => (
              <button
                type="button"
                key={ticket.id}
                onClick={() => onSelect(ticket)}
                className={cn(
                  "w-full text-left px-3 py-3 transition-colors hover:bg-accent/50",
                  selectedId === ticket.id &&
                    "bg-accent/50 border-l-2 border-l-primary",
                )}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-xs text-muted-foreground">
                    {ticket.id}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatRelativeTime(ticket.updatedAt)}
                  </span>
                </div>
                <p className="text-sm font-medium line-clamp-1">
                  {ticket.title}
                </p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-xs text-muted-foreground">
                    {ticket.requester.name}
                  </span>
                  <div className="ml-auto flex items-center gap-1.5">
                    <div className="flex items-center gap-1">
                      <Circle
                        className={`h-1.5 w-1.5 fill-current ${getStatusDotColor(ticket.status)}`}
                      />
                      <span className="text-[10px] text-muted-foreground">
                        {STATUSES.find((s) => s.value === ticket.status)?.label}
                      </span>
                    </div>
                    <Badge
                      variant="outline"
                      className={`text-[10px] px-1.5 py-0 h-4 ${getPriorityColor(ticket.priority)}`}
                    >
                      {ticket.priority}
                    </Badge>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
