"use client";

import { Archive, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { createClosedColumns } from "@/components/dashboard/closed-columns";
import { DataTable } from "@/components/data-table";
import { PageLayout } from "@/components/page-layout";
import { TicketDetailSheet } from "@/components/tickets/ticket-detail-sheet";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useTickets } from "@/hooks/use-ticket-queries";
import type { Ticket } from "@/lib/tickets";

export default function ClosedTicketsPage() {
  const { data: tickets = [], isLoading } = useTickets();
  const [search, setSearch] = useState("");
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const closedTickets = useMemo(() => {
    let result = tickets.filter((t) => t.status === "closed");

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q) ||
          t.requester?.name.toLowerCase().includes(q),
      );
    }

    result.sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );

    return result;
  }, [tickets, search]);

  const columns = useMemo(
    () =>
      createClosedColumns({
        onRowClick: (ticket: Ticket) => {
          setSelectedTicketId(ticket.id);
          setSheetOpen(true);
        },
      }),
    [],
  );

  return (
    <PageLayout
      breadcrumbs={[
        { label: "Tickets", href: "/tickets" },
        { label: "Closed Tickets" },
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Archive className="h-5 w-5 text-muted-foreground" />
            <h1 className="text-lg font-semibold">Closed Tickets</h1>
          </div>
          <div className="relative w-full sm:ml-auto sm:max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search closed tickets..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {isLoading ? (
          <Card>
            <CardContent className="pt-6 space-y-3">
              {["s1", "s2", "s3", "s4", "s5"].map((key) => (
                <Skeleton key={key} className="h-12 w-full" />
              ))}
            </CardContent>
          </Card>
        ) : closedTickets.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Archive className="h-10 w-10 text-muted-foreground mb-3" />
              <p className="text-muted-foreground">
                {search
                  ? "No closed tickets matching your search."
                  : "No closed tickets yet."}
              </p>
            </CardContent>
          </Card>
        ) : (
          <DataTable columns={columns} data={closedTickets} />
        )}
      </div>

      <TicketDetailSheet
        ticketId={selectedTicketId}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />
    </PageLayout>
  );
}
