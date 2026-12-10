import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";

import { buttonClasses } from "@/components/ui/button";
import { AppAvatar } from "@/components/ui/app-avatar";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/format";
import { verifiedPhoto } from "@/lib/verified-media";
import { requireSession } from "@/modules/identity/session";
import { MessageComposer } from "@/modules/messaging/message-composer";
import {
  getConversationView,
  markConversationRead,
} from "@/modules/messaging/service";

export const metadata: Metadata = { title: "Conversación" };

export default async function ConversationPage({
  params,
}: PageProps<"/panel/mensajes/[id]">) {
  const session = await requireSession();
  const { id } = await params;

  const conversation = await getConversationView(id, session.user.id);
  if (!conversation) notFound();

  await markConversationRead(id, session.user.id);

  const others = conversation.participants.filter(
    (participant) => participant.id !== session.user.id,
  );
  const contact = others[0];
  const title =
    others.map((participant) => participant.name).join(", ") || "Conversación";

  return (
    <section className="message-panel" aria-labelledby="conversation-title">
      <header className="conversation-header">
        <Link
          href="/panel/mensajes"
          data-slot="button"
          className={buttonClasses({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeftIcon />
          Mensajes
        </Link>
        <div className="profile-heading">
          {contact && (
            <AppAvatar
              seed={contact.id}
              name={contact.name}
              label=""
              size={44}
              photo={verifiedPhoto(contact.image)?.src}
            />
          )}
          <div>
            <h1 id="conversation-title">{title}</h1>
            <p className="message-property">
              Sobre{" "}
              <Link
                href={`/propiedades/${conversation.propertyId}`}
                className="text-primary hover:underline"
              >
                {conversation.propertyTitle}
              </Link>{" "}
              · {conversation.neighborhood}, {conversation.city}
            </p>
          </div>
        </div>
      </header>

      <div className="message-thread">
        {conversation.messages.length === 0 ? (
          <p className="text-muted-foreground py-6 text-center text-sm">
            Aún no hay mensajes en esta conversación.
          </p>
        ) : (
          <ul className="space-y-3">
            {conversation.messages.map((message) => (
              <li
                key={message.id}
                className={cn(
                  "flex flex-col",
                  message.isMine ? "items-end" : "items-start",
                )}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3.5 py-2 text-sm",
                    message.isMine
                      ? "bg-primary text-primary-foreground rounded-br-sm"
                      : "bg-muted text-foreground rounded-bl-sm",
                  )}
                >
                  <p className="break-words whitespace-pre-wrap">
                    {message.body}
                  </p>
                </div>
                <time
                  dateTime={message.createdAt}
                  className="text-muted-foreground mt-1 text-xs"
                >
                  {formatDateTime(message.createdAt)}
                </time>
              </li>
            ))}
          </ul>
        )}
      </div>

      <MessageComposer conversationId={conversation.id} />
    </section>
  );
}
