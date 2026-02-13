"use client";

import { ArrowLeft, Circle } from "lucide-react";
import { ActivityTimeline } from "@/components/tickets/activity-timeline";
import { ReplyComposer } from "@/components/tickets/reply-composer";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useTicketActivity, useUpdateTicket } from "@/hooks/use-ticket-queries";
import { formatDate, getStatusDotColor } from "@/lib/ticket-utils";
import type { Ticket, TicketPriority, TicketStatus } from "@/lib/tickets";
import { CATEGORIES, PRIORITIES, STATUSES } from "@/lib/tickets";

interface TicketDetailCenterProps {
  ticket: Ticket | null;
  onBack?: () => void;
}

export function TicketDetailCenter({ ticket, onBack }: TicketDetailCenterProps) {
  const { data: activities = [], isLoading: activityLoading } =
    useTicketActivity(ticket?.id ?? "");
  const updateTicket = useUpdateTicket();

  if (!ticket) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground">
        Select a ticket to view details
      </div>
    );
  }

  const handleStatusChange = (status: TicketStatus) => {
    updateTicket.mutate({ id: ticket.id, updates: { status } });
  };

  const handlePriorityChange = (priority: TicketPriority) => {
    updateTicket.mutate({ id: ticket.id, updates: { priority } });
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* Header */}
      <div className="border-b p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {onBack && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 lg:hidden"
                onClick={onBack}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            )}
            <Badge variant="outline" className="font-mono text-xs">
              {ticket.id}
            </Badge>
            <Badge variant="outline" className="text-xs gap-1">
              <Circle
                className={`h-1.5 w-1.5 fill-current ${getStatusDotColor(ticket.status)}`}
              />
              {STATUSES.find((s) => s.value === ticket.status)?.label}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Select
              value={ticket.status}
              onValueChange={(v) => handleStatusChange(v as TicketStatus)}
            >
              <SelectTrigger className="h-8 flex-1 sm:flex-none sm:w-[130px] text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={ticket.priority}
              onValueChange={(v) => handlePriorityChange(v as TicketPriority)}
            >
              <SelectTrigger className="h-8 flex-1 sm:flex-none sm:w-[120px] text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRIORITIES.map((p) => (
                  <SelectItem key={p.value} value={p.value}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <h2 className="text-lg font-semibold">{ticket.title}</h2>

        {/* Metadata */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-xs text-muted-foreground">Requester</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Avatar className="h-5 w-5">
                <AvatarFallback className="text-[9px]">
                  {ticket.requester.avatar}
                </AvatarFallback>
              </Avatar>
              <span>{ticket.requester.name}</span>
            </div>
          </div>
          {ticket.product && (
            <div>
              <span className="text-xs text-muted-foreground">Product</span>
              <p className="mt-0.5">{ticket.product}</p>
            </div>
          )}
          <div>
            <span className="text-xs text-muted-foreground">Category</span>
            <p className="mt-0.5">
              {CATEGORIES.find((c) => c.value === ticket.category)?.label}
            </p>
          </div>
          <div>
            <span className="text-xs text-muted-foreground">Created</span>
            <p className="mt-0.5">{formatDate(ticket.createdAt)}</p>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="p-4 border-b">
        <p className="text-sm text-muted-foreground leading-relaxed">
          {ticket.description}
        </p>
      </div>

      {/* Activity */}
      <ScrollArea className="flex-1 p-4">
        <h3 className="text-sm font-medium mb-3">Conversation</h3>
        {activityLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : (
          <ActivityTimeline activities={activities} />
        )}
      </ScrollArea>

      {/* Reply */}
      <ReplyComposer ticketId={ticket.id} />
    </div>
  );
}
