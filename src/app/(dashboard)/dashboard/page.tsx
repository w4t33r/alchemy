"use client";

import {
  AlertTriangle,
  CheckCircle,
  Clock,
  Ticket as TicketIcon,
} from "lucide-react";
import { useMemo, useState } from "react";
import { createDashboardColumns } from "@/components/dashboard/dashboard-columns";
import { DashboardToolbar } from "@/components/dashboard/dashboard-toolbar";
import { DataTable } from "@/components/data-table";
import { PageLayout } from "@/components/page-layout";
import { TicketDetailSheet } from "@/components/tickets/ticket-detail-sheet";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateTicket,
  useDeleteTicket,
  useStats,
  useTickets,
  useUpdateTicket,
} from "@/hooks/use-ticket-queries";
import {
  CATEGORIES,
  PRIORITIES,
  type Ticket,
  type TicketCategory,
  type TicketPriority,
} from "@/lib/tickets";

const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };

export default function DashboardPage() {
  const { data: tickets = [], isLoading } = useTickets();
  const { data: stats } = useStats();
  const updateTicket = useUpdateTicket();
  const deleteMutation = useDeleteTicket();
  const createTicket = useCreateTicket();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  // Sheet state
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  // Create dialog state
  const [createOpen, setCreateOpen] = useState(false);
  const [newTicket, setNewTicket] = useState({
    title: "",
    description: "",
    priority: "medium" as TicketPriority,
    category: "support" as TicketCategory,
  });

  const filteredTickets = useMemo(() => {
    let result = tickets.filter((t) => t.status !== "closed");

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q) ||
          t.requester.name.toLowerCase().includes(q),
      );
    }
    if (statusFilter !== "all") {
      result = result.filter((t) => t.status === statusFilter);
    }
    if (priorityFilter !== "all") {
      result = result.filter((t) => t.priority === priorityFilter);
    }

    // Sort
    switch (sortBy) {
      case "oldest":
        result.sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        );
        break;
      case "priority":
        result.sort(
          (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority],
        );
        break;
      case "updated":
        result.sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        );
        break;
      default:
        result.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
    }

    return result;
  }, [tickets, search, statusFilter, priorityFilter, sortBy]);

  const columns = useMemo(
    () =>
      createDashboardColumns({
        onRowClick: (ticket: Ticket) => {
          setSelectedTicketId(ticket.id);
          setSheetOpen(true);
        },
        onUpdateStatus: (id, status) => {
          updateTicket.mutate({ id, updates: { status } });
        },
        onDelete: (id) => {
          deleteMutation.mutate(id);
        },
      }),
    [updateTicket, deleteMutation],
  );

  const handleCreate = async () => {
    if (!newTicket.title.trim()) return;
    await createTicket.mutateAsync(newTicket);
    setNewTicket({
      title: "",
      description: "",
      priority: "medium",
      category: "support",
    });
    setCreateOpen(false);
  };

  return (
    <PageLayout breadcrumbs={[{ label: "Dashboard" }]}>
      <div className="space-y-4">
        <DashboardToolbar
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          priorityFilter={priorityFilter}
          onPriorityFilterChange={setPriorityFilter}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          onCreateClick={() => setCreateOpen(true)}
        />

        {/* Stats Cards */}
        {stats && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="relative overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Total Tickets
                    </p>
                    <p className="mt-2 text-3xl font-bold tabular-nums">
                      {stats.total}
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <TicketIcon className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <div className="mt-3 h-1.5 w-full rounded-full bg-muted">
                  <div
                    className="h-1.5 rounded-full bg-primary transition-all"
                    style={{ width: "100%" }}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Open
                    </p>
                    <p className="mt-2 text-3xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
                      {stats.open}
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10">
                    <Clock className="h-6 w-6 text-blue-500" />
                  </div>
                </div>
                <div className="mt-3 h-1.5 w-full rounded-full bg-muted">
                  <div
                    className="h-1.5 rounded-full bg-blue-500 transition-all"
                    style={{
                      width: `${stats.total ? Math.round((stats.open / stats.total) * 100) : 0}%`,
                    }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  {stats.total
                    ? Math.round((stats.open / stats.total) * 100)
                    : 0}
                  % of total
                </p>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      High Priority
                    </p>
                    <p className="mt-2 text-3xl font-bold tabular-nums text-orange-600 dark:text-orange-400">
                      {stats.highPriority}
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500/10">
                    <AlertTriangle className="h-6 w-6 text-orange-500" />
                  </div>
                </div>
                <div className="mt-3 h-1.5 w-full rounded-full bg-muted">
                  <div
                    className="h-1.5 rounded-full bg-orange-500 transition-all"
                    style={{
                      width: `${stats.total ? Math.round((stats.highPriority / stats.total) * 100) : 0}%`,
                    }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  {stats.total
                    ? Math.round((stats.highPriority / stats.total) * 100)
                    : 0}
                  % of total
                </p>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Assigned to Me
                    </p>
                    <p className="mt-2 text-3xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                      {stats.assigned}
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10">
                    <CheckCircle className="h-6 w-6 text-emerald-500" />
                  </div>
                </div>
                <div className="mt-3 h-1.5 w-full rounded-full bg-muted">
                  <div
                    className="h-1.5 rounded-full bg-emerald-500 transition-all"
                    style={{
                      width: `${stats.total ? Math.round((stats.assigned / stats.total) * 100) : 0}%`,
                    }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  {stats.total
                    ? Math.round((stats.assigned / stats.total) * 100)
                    : 0}
                  % of total
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {isLoading ? (
          <Card>
            <CardContent className="pt-6 space-y-3">
              {["s1", "s2", "s3", "s4", "s5"].map((key) => (
                <Skeleton key={key} className="h-12 w-full" />
              ))}
            </CardContent>
          </Card>
        ) : filteredTickets.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <p className="text-muted-foreground">
                {search || statusFilter !== "all" || priorityFilter !== "all"
                  ? "No tickets found matching your filters."
                  : "No open tickets."}
              </p>
            </CardContent>
          </Card>
        ) : (
          <DataTable columns={columns} data={filteredTickets} />
        )}
      </div>

      <TicketDetailSheet
        ticketId={selectedTicketId}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Ticket</DialogTitle>
            <DialogDescription>
              Fill in the details to create a new support ticket.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="Enter ticket title"
                value={newTicket.title}
                onChange={(e) =>
                  setNewTicket({ ...newTicket, title: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Enter ticket description"
                value={newTicket.description}
                onChange={(e) =>
                  setNewTicket({ ...newTicket, description: e.target.value })
                }
                rows={4}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={newTicket.priority}
                  onValueChange={(v) =>
                    setNewTicket({
                      ...newTicket,
                      priority: v as TicketPriority,
                    })
                  }
                >
                  <SelectTrigger id="priority">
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
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={newTicket.category}
                  onValueChange={(v) =>
                    setNewTicket({
                      ...newTicket,
                      category: v as TicketCategory,
                    })
                  }
                >
                  <SelectTrigger id="category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={createTicket.isPending}>
              Create Ticket
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageLayout>
  );
}
