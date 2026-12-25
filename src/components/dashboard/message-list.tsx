"use client";

import { Mail, MailOpen, Reply, Trash2 } from "lucide-react";

import { deleteMessageAction, markMessageAction } from "@/app/actions";
import { useAction } from "@/components/dashboard/use-action";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { MessageRecord } from "@/types/db";

export function MessageList({ messages }: { messages: MessageRecord[] }) {
  const { pending, run } = useAction();

  return (
    <ul className="space-y-4">
      {messages.map((message) => (
        <li key={message.id}>
          <Card className={message.is_read ? "hover:translate-y-0" : "border-primary/60 hover:translate-y-0"}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="break-words font-semibold">
                  {message.subject}
                  {message.is_read ? null : <span className="ml-2 text-xs font-medium text-muted">New</span>}
                </h3>
                <p className="break-words text-sm text-muted">
                  {message.sender_name}, {message.sender_email}
                </p>
              </div>
              <time dateTime={new Date(message.created_at).toISOString()} className="text-sm text-muted">
                {new Date(message.created_at).toISOString().slice(0, 16).replace("T", " ")} UTC
              </time>
            </div>
            <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-relaxed">{message.body}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={`mailto:${encodeURIComponent(message.sender_email)}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}
                className="inline-flex h-9 items-center rounded-xl border border-border px-3 text-sm font-medium hover:border-primary/45"
              >
                <Reply className="mr-2 h-4 w-4" />
                Reply by email
              </a>
              <Button variant="ghost" size="sm" disabled={pending} onClick={() => run(() => markMessageAction(message.id, !message.is_read))}>
                {message.is_read ? <Mail className="mr-2 h-4 w-4" /> : <MailOpen className="mr-2 h-4 w-4" />}
                {message.is_read ? "Mark unread" : "Mark read"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={pending}
                onClick={() => {
                  if (window.confirm("Delete this message?")) run(() => deleteMessageAction(message.id));
                }}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}
