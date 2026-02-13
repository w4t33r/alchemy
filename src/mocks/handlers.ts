import { delay, HttpResponse, http } from "msw";
import type { ActivityEntry, Ticket } from "@/lib/tickets";
import { CURRENT_USER } from "@/lib/users";
import { seedActivities, seedTickets } from "./seed-data";

const db = new Map<string, Ticket>(seedTickets.map((t) => [t.id, t]));
const activityDb = new Map<string, ActivityEntry>(
  seedActivities.map((a) => [a.id, a]),
);

let nextTicketId = seedTickets.length + 1;
let nextActivityId = seedActivities.length + 1;

function generateTicketId(): string {
  return `TKT-${String(nextTicketId++).padStart(3, "0")}`;
}

function generateActivityId(): string {
  return `act-${String(nextActivityId++).padStart(3, "0")}`;
}

function createActivity(
  partial: Omit<ActivityEntry, "id" | "createdAt">,
): ActivityEntry {
  const entry: ActivityEntry = {
    ...partial,
    id: generateActivityId(),
    createdAt: new Date().toISOString(),
  };
  activityDb.set(entry.id, entry);
  return entry;
}

export const handlers = [
  // GET /api/tickets — with optional query params: assignee, status, search
  http.get("/api/tickets", async ({ request }) => {
    await delay(150);
    const url = new URL(request.url);
    const assignee = url.searchParams.get("assignee");
    const status = url.searchParams.get("status");
    const search = url.searchParams.get("search");

    let tickets = Array.from(db.values());

    if (assignee) {
      tickets = tickets.filter((t) => t.assignee?.id === assignee);
    }
    if (status) {
      tickets = tickets.filter((t) => t.status === status);
    }
    if (search) {
      const q = search.toLowerCase();
      tickets = tickets.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q) ||
          t.requester?.name.toLowerCase().includes(q),
      );
    }

    tickets.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    return HttpResponse.json(tickets);
  }),

  // GET /api/tickets/:id
  http.get("/api/tickets/:id", async ({ params }) => {
    await delay(150);
    const ticket = db.get(params.id as string);
    if (!ticket) {
      return HttpResponse.json(
        { message: "Ticket not found" },
        { status: 404 },
      );
    }
    return HttpResponse.json(ticket);
  }),

  // POST /api/tickets
  http.post("/api/tickets", async ({ request }) => {
    await delay(150);
    const body = (await request.json()) as Partial<Ticket>;
    const now = new Date().toISOString();
    const ticket: Ticket = {
      id: generateTicketId(),
      title: body.title ?? "",
      description: body.description ?? "",
      status: "open",
      priority: body.priority ?? "medium",
      category: body.category ?? "support",
      requester: body.requester ?? CURRENT_USER,
      assignee: body.assignee ?? null,
      product: body.product,
      createdAt: now,
      updatedAt: now,
    };
    db.set(ticket.id, ticket);

    createActivity({
      ticketId: ticket.id,
      type: "created",
      author: ticket.requester,
      content: "Ticket created",
      isInternal: false,
    });

    return HttpResponse.json(ticket, { status: 201 });
  }),

  // PATCH /api/tickets/:id — auto-creates activity on status/priority change
  http.patch("/api/tickets/:id", async ({ params, request }) => {
    await delay(150);
    const ticket = db.get(params.id as string);
    if (!ticket) {
      return HttpResponse.json(
        { message: "Ticket not found" },
        { status: 404 },
      );
    }
    const updates = (await request.json()) as Partial<Ticket>;

    // Track changes for activity
    if (updates.status && updates.status !== ticket.status) {
      createActivity({
        ticketId: ticket.id,
        type: "status_change",
        author: CURRENT_USER,
        oldValue: ticket.status,
        newValue: updates.status,
        isInternal: false,
      });
    }
    if (updates.priority && updates.priority !== ticket.priority) {
      createActivity({
        ticketId: ticket.id,
        type: "priority_change",
        author: CURRENT_USER,
        oldValue: ticket.priority,
        newValue: updates.priority,
        isInternal: false,
      });
    }

    const updated: Ticket = {
      ...ticket,
      ...updates,
      id: ticket.id,
      createdAt: ticket.createdAt,
      updatedAt: new Date().toISOString(),
    };
    db.set(updated.id, updated);
    return HttpResponse.json(updated);
  }),

  // DELETE /api/tickets/:id
  http.delete("/api/tickets/:id", async ({ params }) => {
    await delay(150);
    const id = params.id as string;
    if (!db.has(id)) {
      return HttpResponse.json(
        { message: "Ticket not found" },
        { status: 404 },
      );
    }
    db.delete(id);
    return new HttpResponse(null, { status: 204 });
  }),

  // GET /api/tickets/:id/activity
  http.get("/api/tickets/:id/activity", async ({ params }) => {
    await delay(100);
    const ticketId = params.id as string;
    const activities = Array.from(activityDb.values())
      .filter((a) => a.ticketId === ticketId)
      .sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      );
    return HttpResponse.json(activities);
  }),

  // POST /api/tickets/:id/comments
  http.post("/api/tickets/:id/comments", async ({ params, request }) => {
    await delay(150);
    const ticketId = params.id as string;
    const ticket = db.get(ticketId);
    if (!ticket) {
      return HttpResponse.json(
        { message: "Ticket not found" },
        { status: 404 },
      );
    }

    const body = (await request.json()) as {
      content: string;
      isInternal?: boolean;
    };

    const activity = createActivity({
      ticketId,
      type: body.isInternal ? "note" : "comment",
      author: CURRENT_USER,
      content: body.content,
      isInternal: body.isInternal ?? false,
    });

    // Update ticket timestamp
    ticket.updatedAt = new Date().toISOString();
    db.set(ticket.id, ticket);

    return HttpResponse.json(activity, { status: 201 });
  }),

  // GET /api/stats
  http.get("/api/stats", async () => {
    await delay(100);
    const tickets = Array.from(db.values());
    const stats = {
      total: tickets.length,
      open: tickets.filter(
        (t) => t.status === "open" || t.status === "in-progress",
      ).length,
      highPriority: tickets.filter(
        (t) =>
          (t.priority === "high" || t.priority === "critical") &&
          t.status !== "closed",
      ).length,
      assigned: tickets.filter((t) => t.assignee?.id === CURRENT_USER.id)
        .length,
    };
    return HttpResponse.json(stats);
  }),
];
