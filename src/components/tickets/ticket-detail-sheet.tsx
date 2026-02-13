"use client";

import { Circle, X } from "lucide-react";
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
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useTicket,
  useTicketActivity,
  useUpdateTicket,
} from "@/hooks/use-ticket-queries";
import { formatDate, getStatusDotColor } from "@/lib/ticket-utils";
import {
  PRIORITIES,
  STATUSES,
  type TicketPriority,
  type TicketStatus,
} from "@/lib/tickets";
import { ActivityTimeline } from "./activity-timeline";
import { ReplyComposer } from "./reply-composer";

interface TicketDetailSheetProps {
  ticketId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TicketDetailSheet({
  ticketId,
  open,
  onOpenChange,
}: TicketDetailSheetProps) {
  const { data: ticket, isLoading: ticketLoading } = useTicket(ticketId ?? "");
  const { data: activities = [], isLoading: activityLoading } =
    useTicketActivity(ticketId ?? "");
  const updateTicket = useUpdateTicket();

  const handleStatusChange = (status: TicketStatus) => {
    if (ticketId) {
      updateTicket.mutate({ id: ticketId, updates: { status } });
    }
  };

  const handlePriorityChange = (priority: TicketPriority) => {
    if (ticketId) {
      updateTicket.mutate({ id: ticketId, updates: { priority } });
    }
  };

  const isLoading = !ticketId || ticketLoading || !ticket;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        className="w-full sm:w-[600px] sm:max-w-[600px] p-0 flex flex-col"
        showCloseButton={false}
      >
        {isLoading ? (
          <>
            <SheetHeader className="sr-only">
              <SheetTitle>Loading ticket</SheetTitle>
              <SheetDescription>Loading ticket details</SheetDescription>
            </SheetHeader>
            <div className="p-6 space-y-4">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-40 w-full" />
            </div>
          </>
        ) : (
          <>
            {/* Header */}
            <SheetHeader className="p-4 pb-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="font-mono text-xs">
                    {ticket.id}
                  </Badge>
                  <div className="flex items-center gap-1.5">
                    <Circle
                      className={`h-2 w-2 fill-current ${getStatusDotColor(ticket.status)}`}
                    />
                    <span className="text-sm">
                      {STATUSES.find((s) => s.value === ticket.status)?.label}
                    </span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => onOpenChange(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <SheetDescription className="sr-only">
                Ticket details for {ticket.id}
              </SheetDescription>
            </SheetHeader>

            {/* Dropdowns */}
            <div className="px-4 pt-3 flex gap-2">
              <Select
                value={ticket.status}
                onValueChange={(v) => handleStatusChange(v as TicketStatus)}
              >
                <SelectTrigger className="h-8 w-[140px] text-xs">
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
                <SelectTrigger className="h-8 w-[130px] text-xs">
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

            {/* Title + Description */}
            <div className="px-4 pt-3">
              <SheetTitle className="text-lg">{ticket.title}</SheetTitle>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                {ticket.description}
              </p>
            </div>

            {/* Metadata grid */}
            <div className="px-4 pt-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                {ticket.requester && (
                  <>
                    <div>
                      <span className="text-muted-foreground text-xs">
                        Requester
                      </span>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <Avatar className="h-5 w-5">
                          <AvatarFallback className="text-[9px]">
                            {ticket.requester.avatar}
                          </AvatarFallback>
                        </Avatar>
                        <span>{ticket.requester.name}</span>
                      </div>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-xs">
                        Email
                      </span>
                      <p className="mt-0.5">{ticket.requester.email}</p>
                    </div>
                  </>
                )}
                {ticket.assignee && (
                  <div>
                    <span className="text-muted-foreground text-xs">
                      Assignee
                    </span>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <Avatar className="h-5 w-5">
                        <AvatarFallback className="text-[9px]">
                          {ticket.assignee.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <span>{ticket.assignee.name}</span>
                    </div>
                  </div>
                )}
                {ticket.product && (
                  <div>
                    <span className="text-muted-foreground text-xs">
                      Product
                    </span>
                    <p className="mt-0.5">{ticket.product}</p>
                  </div>
                )}
                <div>
                  <span className="text-muted-foreground text-xs">Created</span>
                  <p className="mt-0.5">
                    {formatDate(ticket.createdAt, "long")}
                  </p>
                </div>
              </div>
            </div>

            <Separator className="mt-4" />

            {/* Activity Timeline */}
            <ScrollArea className="flex-1 px-4 py-3">
              <h3 className="text-sm font-medium mb-3">Activity</h3>
              {activityLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : (
                <ActivityTimeline activities={activities} />
              )}
            </ScrollArea>

            {/* Reply Composer */}
            <ReplyComposer ticketId={ticket.id} />
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
