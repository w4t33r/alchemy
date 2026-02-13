"use client";

import { Bold, Italic, Link, List, Send } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useCreateComment } from "@/hooks/use-ticket-queries";

interface ReplyComposerProps {
  ticketId: string;
}

export function ReplyComposer({ ticketId }: ReplyComposerProps) {
  const [content, setContent] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const createComment = useCreateComment();

  const handleSend = () => {
    if (!content.trim()) return;
    createComment.mutate(
      { ticketId, content: content.trim(), isInternal },
      {
        onSuccess: () => setContent(""),
      },
    );
  };

  return (
    <div className="border-t p-4 space-y-3">
      <Tabs
        value={isInternal ? "note" : "reply"}
        onValueChange={(v) => setIsInternal(v === "note")}
      >
        <TabsList className="h-8">
          <TabsTrigger value="reply" className="text-xs px-3">
            Public Reply
          </TabsTrigger>
          <TabsTrigger value="note" className="text-xs px-3">
            Internal Note
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <Textarea
        placeholder={
          isInternal ? "Write an internal note..." : "Write a reply..."
        }
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={3}
        className={
          isInternal
            ? "bg-amber-50 border-amber-200 dark:bg-amber-950 dark:border-amber-800"
            : ""
        }
      />

      <div className="flex items-center justify-between">
        <div className="hidden sm:flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-7 w-7" disabled>
            <Bold className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" disabled>
            <Italic className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" disabled>
            <Link className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" disabled>
            <List className="h-3.5 w-3.5" />
          </Button>
        </div>

        <Button
          size="sm"
          onClick={handleSend}
          disabled={!content.trim() || createComment.isPending}
          className="gap-1.5"
        >
          <Send className="h-3.5 w-3.5" />
          {isInternal ? "Add Note" : "Send Reply"}
        </Button>
      </div>
    </div>
  );
}
