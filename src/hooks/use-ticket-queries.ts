"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api";
import type { Ticket } from "@/lib/tickets";
import { CURRENT_USER } from "@/lib/users";

const TICKETS_LIST_KEY = ["tickets", "list"] as const;
const ticketDetailKey = (id: string) => ["tickets", "detail", id] as const;
const ticketActivityKey = (id: string) => ["tickets", "activity", id] as const;
const STATS_KEY = ["stats"] as const;

export function useTickets(filters?: api.TicketFilters) {
  return useQuery({
    queryKey: [...TICKETS_LIST_KEY, filters ?? {}],
    queryFn: () => api.fetchTickets(filters),
  });
}

export function useAssignedTickets() {
  return useTickets({ assignee: CURRENT_USER.id });
}

export function useTicket(id: string) {
  return useQuery({
    queryKey: ticketDetailKey(id),
    queryFn: () => api.fetchTicket(id),
    enabled: !!id,
  });
}

export function useTicketActivity(ticketId: string) {
  return useQuery({
    queryKey: ticketActivityKey(ticketId),
    queryFn: () => api.fetchTicketActivity(ticketId),
    enabled: !!ticketId,
  });
}

export function useStats() {
  return useQuery({
    queryKey: STATS_KEY,
    queryFn: api.fetchStats,
  });
}

export function useCreateTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.createTicket,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TICKETS_LIST_KEY });
      queryClient.invalidateQueries({ queryKey: STATS_KEY });
    },
  });
}

export function useUpdateTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      updates,
    }: {
      id: string;
      updates: Partial<Omit<Ticket, "id" | "createdAt">>;
    }) => api.updateTicket(id, updates),
    onSuccess: (updatedTicket) => {
      queryClient.setQueryData(
        ticketDetailKey(updatedTicket.id),
        updatedTicket,
      );
      queryClient.invalidateQueries({ queryKey: TICKETS_LIST_KEY });
      queryClient.invalidateQueries({ queryKey: STATS_KEY });
      queryClient.invalidateQueries({
        queryKey: ticketActivityKey(updatedTicket.id),
      });
    },
  });
}

export function useDeleteTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.deleteTicket,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TICKETS_LIST_KEY });
      queryClient.invalidateQueries({ queryKey: STATS_KEY });
    },
  });
}

export function useCreateComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      ticketId,
      content,
      isInternal,
    }: {
      ticketId: string;
      content: string;
      isInternal?: boolean;
    }) => api.createComment(ticketId, { content, isInternal }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ticketActivityKey(variables.ticketId),
      });
      queryClient.invalidateQueries({ queryKey: TICKETS_LIST_KEY });
    },
  });
}
