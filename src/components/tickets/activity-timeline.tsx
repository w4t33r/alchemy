"use client";

import {
  Activity,
  ArrowUpDown,
  MessageSquare,
  Plus,
  RefreshCw,
  StickyNote,
  UserPlus,
} from "lucide-react";
import { formatRelativeTime, getActivityDescription } from "@/lib/ticket-utils";
import type { ActivityEntry } from "@/lib/tickets";

const iconMap: Record<string, typeof MessageSquare> = {
  MessageSquare,
  RefreshCw,
  ArrowUpDown,
  UserPlus,
  StickyNote,
  Plus,
  Activity,
};

function getIcon(type: ActivityEntry["type"]) {
  switch (type) {
    case "comment":
      return MessageSquare;
    case "status_change":
      return RefreshCw;
    case "priority_change":
      return ArrowUpDown;
    case "assignment":
      return UserPlus;
    case "note":
      return StickyNote;
    case "created":
      return Plus;
    default:
      return Activity;
  }
}

interface ActivityTimelineProps {
  activities: ActivityEntry[];
}

export function ActivityTimeline({ activities }: ActivityTimelineProps) {
  if (activities.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-8 text-center">
        No activity yet.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {activities.map((entry, index) => {
        const Icon = getIcon(entry.type);
        const description = getActivityDescription(
          entry.type,
          entry.author.name,
          entry.oldValue,
          entry.newValue,
        );
        const isNote = entry.type === "note";
        const isComment = entry.type === "comment";
        const hasContent = isComment || isNote;

        return (
          <div key={entry.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  isNote
                    ? "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </div>
              {index < activities.length - 1 && (
                <div className="w-px flex-1 bg-border mt-1" />
              )}
            </div>

            <div className="flex-1 pb-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{description}</span>
                <span className="text-xs text-muted-foreground">
                  {formatRelativeTime(entry.createdAt)}
                </span>
              </div>

              {hasContent && entry.content && (
                <div
                  className={`mt-2 rounded-md p-3 text-sm ${
                    isNote
                      ? "bg-amber-50 border border-amber-200 dark:bg-amber-950 dark:border-amber-800"
                      : "bg-muted/50"
                  }`}
                >
                  {isNote && (
                    <span className="text-xs font-medium text-amber-600 dark:text-amber-400 block mb-1">
                      Internal Note
                    </span>
                  )}
                  <p className="whitespace-pre-wrap">{entry.content}</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
