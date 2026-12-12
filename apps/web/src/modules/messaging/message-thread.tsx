"use client";

import { useEffect, useRef } from "react";

import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ConversationMessage } from "./service";

export function MessageThread({
  conversationId,
  messages,
}: {
  conversationId: string;
  messages: ConversationMessage[];
}) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = container.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [conversationId, messages.length]);

  return (
    <div
      ref={container}
      className="message-thread"
      role="log"
      aria-label="Mensajes de la conversación"
      tabIndex={0}
    >
      {messages.length === 0 ? (
        <p className="message-thread-empty">
          Aún no hay mensajes en esta conversación.
        </p>
      ) : (
        <ul className="message-thread-list">
          {messages.map((message) => (
            <li
              key={message.id}
              className={cn(
                "message-bubble-row",
                message.isMine ? "is-mine" : "is-theirs",
              )}
            >
              <div
                className={cn(
                  "message-bubble",
                  message.isMine ? "is-mine" : "is-theirs",
                )}
              >
                <p>{message.body}</p>
              </div>
              <time dateTime={message.createdAt}>
                {formatDateTime(message.createdAt)}
              </time>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
