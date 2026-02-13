"use client";

import { Briefcase, Circle, Mail } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { formatRelativeTime, getStatusDotColor } from "@/lib/ticket-utils";
import type { Ticket } from "@/lib/tickets";
import { STATUSES } from "@/lib/tickets";

interface CustomerContextCardProps {
  ticket: Ticket | null;
  allTickets: Ticket[];
}

export function CustomerContextCard({
  ticket,
  allTickets,
}: CustomerContextCardProps) {
  if (!ticket) return null;

  const requester = ticket.requester;
  const relatedTickets = allTickets.filter(
    (t) => t.requester.id === requester.id && t.id !== ticket.id,
  );

  return (
    <div className="w-72 border-l bg-background hidden 2xl:flex flex-col">
      <div className="p-4 border-b">
        <h3 className="text-sm font-medium mb-3">Customer Info</h3>
        <div className="flex items-center gap-3 mb-3">
          <Avatar className="h-10 w-10">
            <AvatarFallback className="text-sm">
              {requester.avatar}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-medium">{requester.name}</p>
            <p className="text-xs text-muted-foreground">{requester.role}</p>
          </div>
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Mail className="h-3.5 w-3.5" />
            <span className="text-xs truncate">{requester.email}</span>
          </div>
          {ticket.product && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Briefcase className="h-3.5 w-3.5" />
              <span className="text-xs">{ticket.product}</span>
            </div>
          )}
        </div>
      </div>

      <div className="p-4">
        <h4 className="text-xs font-medium text-muted-foreground mb-2">
          Recent Tickets ({relatedTickets.length})
        </h4>
        <ScrollArea className="max-h-[400px]">
          {relatedTickets.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No other tickets from this customer.
            </p>
          ) : (
            <div className="space-y-2">
              {relatedTickets.slice(0, 5).map((t) => (
                <div
                  key={t.id}
                  className="rounded-md border p-2 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-muted-foreground">
                      {t.id}
                    </span>
                    <span className="text-muted-foreground">
                      {formatRelativeTime(t.updatedAt)}
                    </span>
                  </div>
                  <p className="font-medium line-clamp-1">{t.title}</p>
                  <div className="flex items-center gap-1">
                    <Circle
                      className={`h-1.5 w-1.5 fill-current ${getStatusDotColor(t.status)}`}
                    />
                    <span className="text-muted-foreground">
                      {STATUSES.find((s) => s.value === t.status)?.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
}
