"use client";

import { Circle } from "lucide-react";
import { useRouter } from "next/navigation";
import { use } from "react";
import { PageLayout } from "@/components/page-layout";
import { ActivityTimeline } from "@/components/tickets/activity-timeline";
import { ReplyComposer } from "@/components/tickets/reply-composer";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useDeleteTicket,
  useTicket,
  useTicketActivity,
  useUpdateTicket,
} from "@/hooks/use-ticket-queries";
import { formatDate, getStatusDotColor } from "@/lib/ticket-utils";
import type { TicketPriority, TicketStatus } from "@/lib/tickets";
import { CATEGORIES, PRIORITIES, STATUSES } from "@/lib/tickets";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function TicketDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  const { data: ticket, isLoading } = useTicket(id);
  const { data: activities = [] } = useTicketActivity(id);
  const updateTicket = useUpdateTicket();
  const deleteMutation = useDeleteTicket();

  const handleStatusChange = (status: TicketStatus) => {
    updateTicket.mutate({ id, updates: { status } });
  };

  const handlePriorityChange = (priority: TicketPriority) => {
    updateTicket.mutate({ id, updates: { priority } });
  };

  const handleDelete = () => {
    deleteMutation.mutate(id, {
      onSuccess: () => router.push("/tickets"),
    });
  };

  if (isLoading) {
    return (
      <PageLayout
        breadcrumbs={[
          { label: "Tickets", href: "/tickets" },
          { label: "Loading..." },
        ]}
      >
        <div className="flex gap-6">
          <div className="flex-1">
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-8 w-3/4 mt-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-40 w-full" />
              </CardContent>
            </Card>
          </div>
          <div className="w-80">
            <Card>
              <CardContent className="pt-6">
                <Skeleton className="h-40 w-full" />
              </CardContent>
            </Card>
          </div>
        </div>
      </PageLayout>
    );
  }

  if (!ticket) {
    return (
      <PageLayout
        breadcrumbs={[
          { label: "Tickets", href: "/tickets" },
          { label: "Not Found" },
        ]}
      >
        <Card>
          <CardContent className="pt-6 text-center space-y-4">
            <p className="text-lg font-medium">Ticket not found</p>
            <Button onClick={() => router.push("/tickets")}>
              Back to Tickets
            </Button>
          </CardContent>
        </Card>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      breadcrumbs={[
        { label: "Tickets", href: "/tickets" },
        { label: ticket.title },
      ]}
    >
      <div className="flex gap-6">
        {/* Main content */}
        <div className="flex-1 space-y-6">
          <Card>
            <CardHeader>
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
              <CardTitle className="text-2xl mt-2">{ticket.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border rounded-md p-4 bg-muted/50">
                <p className="whitespace-pre-wrap text-sm">
                  {ticket.description}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Activity + Reply */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="max-h-[500px]">
                <ActivityTimeline activities={activities} />
              </ScrollArea>
            </CardContent>
            <ReplyComposer ticketId={ticket.id} />
          </Card>
        </div>

        {/* Sidebar */}
        <div className="w-80 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Status</Label>
                <Select
                  value={ticket.status}
                  onValueChange={(v) => handleStatusChange(v as TicketStatus)}
                >
                  <SelectTrigger className="h-8 text-xs">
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
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Priority
                </Label>
                <Select
                  value={ticket.priority}
                  onValueChange={(v) =>
                    handlePriorityChange(v as TicketPriority)
                  }
                >
                  <SelectTrigger className="h-8 text-xs">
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

              <Separator />

              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-xs text-muted-foreground">
                    Requester
                  </span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Avatar className="h-5 w-5">
                      <AvatarFallback className="text-[9px]">
                        {ticket.requester.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <span>{ticket.requester.name}</span>
                  </div>
                </div>
                {ticket.assignee && (
                  <div>
                    <span className="text-xs text-muted-foreground">
                      Assignee
                    </span>
                    <div className="flex items-center gap-2 mt-0.5">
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
                    <span className="text-xs text-muted-foreground">
                      Product
                    </span>
                    <p className="mt-0.5">{ticket.product}</p>
                  </div>
                )}
                <div>
                  <span className="text-xs text-muted-foreground">
                    Category
                  </span>
                  <p className="mt-0.5">
                    {CATEGORIES.find((c) => c.value === ticket.category)?.label}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Created</span>
                  <p className="mt-0.5">
                    {formatDate(ticket.createdAt, "long")}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">
                    Last Updated
                  </span>
                  <p className="mt-0.5">
                    {formatDate(ticket.updatedAt, "long")}
                  </p>
                </div>
              </div>

              <Separator />

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm" className="w-full">
                    Delete Ticket
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this ticket?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete &quot;{ticket.title}&quot;.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete}>
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageLayout>
  );
}
