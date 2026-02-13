import type {
  ActivityEntry,
  Ticket,
  TicketCategory,
  TicketPriority,
} from "./tickets";

const BASE_URL = "/api/tickets";

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      (body as { message?: string }).message ?? `Request failed: ${res.status}`,
    );
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export interface TicketFilters {
  assignee?: string;
  status?: string;
  search?: string;
}

export async function fetchTickets(filters?: TicketFilters): Promise<Ticket[]> {
  const params = new URLSearchParams();
  if (filters?.assignee) params.set("assignee", filters.assignee);
  if (filters?.status) params.set("status", filters.status);
  if (filters?.search) params.set("search", filters.search);

  const qs = params.toString();
  const res = await fetch(`${BASE_URL}${qs ? `?${qs}` : ""}`);
  return handleResponse<Ticket[]>(res);
}

export async function fetchTicket(id: string): Promise<Ticket> {
  const res = await fetch(`${BASE_URL}/${id}`);
  return handleResponse<Ticket>(res);
}

export async function createTicket(data: {
  title: string;
  description: string;
  priority: TicketPriority;
  category: TicketCategory;
}): Promise<Ticket> {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse<Ticket>(res);
}

export async function updateTicket(
  id: string,
  updates: Partial<Omit<Ticket, "id" | "createdAt">>,
): Promise<Ticket> {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  return handleResponse<Ticket>(res);
}

export async function deleteTicket(id: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/${id}`, { method: "DELETE" });
  return handleResponse<void>(res);
}

export async function fetchTicketActivity(
  ticketId: string,
): Promise<ActivityEntry[]> {
  const res = await fetch(`${BASE_URL}/${ticketId}/activity`);
  return handleResponse<ActivityEntry[]>(res);
}

export async function createComment(
  ticketId: string,
  data: { content: string; isInternal?: boolean },
): Promise<ActivityEntry> {
  const res = await fetch(`${BASE_URL}/${ticketId}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse<ActivityEntry>(res);
}

export interface DashboardStats {
  total: number;
  open: number;
  highPriority: number;
  assigned: number;
}

export async function fetchStats(): Promise<DashboardStats> {
  const res = await fetch("/api/stats");
  return handleResponse<DashboardStats>(res);
}
