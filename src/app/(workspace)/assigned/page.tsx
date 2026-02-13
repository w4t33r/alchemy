"use client";

import { useState } from "react";
import { CustomerContextCard } from "@/components/assigned/customer-context-card";
import { TicketDetailCenter } from "@/components/assigned/ticket-detail-center";
import { TicketListPanel } from "@/components/assigned/ticket-list-panel";
import { Skeleton } from "@/components/ui/skeleton";
import { useAssignedTickets, useTickets } from "@/hooks/use-ticket-queries";

export default function AssignedPage() {
  const { data: assignedTickets = [], isLoading } = useAssignedTickets();
  const { data: allTickets = [] } = useTickets();
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  // Only show non-closed tickets
  const openTickets = assignedTickets.filter((t) => t.status !== "closed");

  // Resolve selected ticket from fresh data
  const freshTicket = selectedTicketId
    ? (openTickets.find((t) => t.id === selectedTicketId) ?? null)
    : (openTickets[0] ?? null);

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-3.5rem)]">
        <div className="w-full lg:w-96 border-r p-4 space-y-3">
          {["s1", "s2", "s3", "s4", "s5"].map((key) => (
            <Skeleton key={key} className="h-16 w-full" />
          ))}
        </div>
        <div className="hidden lg:block flex-1 p-6">
          <Skeleton className="h-8 w-48 mb-4" />
          <Skeleton className="h-40 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)]">
      {/* Mobile: show list OR detail; Desktop: always show both */}
      <div className={`${showDetail ? "hidden" : "flex"} lg:flex`}>
        <TicketListPanel
          tickets={openTickets}
          selectedId={freshTicket?.id ?? null}
          onSelect={(ticket) => {
            setSelectedTicketId(ticket.id);
            setShowDetail(true);
          }}
        />
      </div>
      <div className={`${showDetail ? "flex" : "hidden"} lg:flex flex-1 min-w-0`}>
        <TicketDetailCenter
          ticket={freshTicket}
          onBack={() => setShowDetail(false)}
        />
      </div>
      <CustomerContextCard ticket={freshTicket} allTickets={allTickets} />
    </div>
  );
}
