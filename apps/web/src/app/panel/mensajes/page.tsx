import Link from "next/link";
import type { Metadata } from "next";
import { MessageSquareIcon } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { AppAvatar } from "@/components/ui/app-avatar";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/format";
import { verifiedPhoto } from "@/lib/verified-media";
import { requireSession } from "@/modules/identity/session";
import { listConversationsForUser } from "@/modules/messaging/service";

export const metadata: Metadata = { title: "Mensajes" };

export default async function MessagesPage() {
  const session = await requireSession();
  const conversations = await listConversationsForUser(session.user.id);

  return (
    <div className="dash-stack">
      <header className="dash-page-head">
        <div>
          <p className="section-kicker">Bandeja</p>
          <h1>Mensajes</h1>
          <p>
            Conversaciones con las personas interesadas en tus inmuebles o con
            quienes publican.
          </p>
        </div>
      </header>
      <section className="message-panel" aria-label="Conversaciones">
        {conversations.length === 0 ? (
        <EmptyState
          icon={<MessageSquareIcon className="size-5" aria-hidden="true" />}
          title="No tienes conversaciones"
          description="Las conversaciones aparecen aquí cuando contactas a un anunciante o alguien te escribe."
        />
      ) : (
        <ul className="message-list">
          {conversations.map((conversation) => {
            const contact = conversation.otherParticipant;
            return (
              <li key={conversation.id}>
                <Link
                  href={`/panel/mensajes/${conversation.id}`}
                  className="message-row"
                >
                  <AppAvatar
                    seed={contact?.id ?? conversation.id}
                    name={contact?.name ?? "Participante"}
                    label=""
                    size={44}
                    photo={verifiedPhoto(contact?.image ?? null)?.src}
                  />
                  <div className="message-row-content">
                    <p className="message-name">
                      {contact?.name ?? "Participante"}
                    </p>
                    <p className="message-property">
                      {conversation.propertyTitle}
                    </p>
                    <p className="message-preview">
                      {conversation.lastMessage ?? "Sin mensajes todavía"}
                    </p>
                  </div>
                  <div className="message-row-meta">
                    {conversation.lastMessageAt && (
                      <time dateTime={conversation.lastMessageAt}>
                        {formatDateTime(conversation.lastMessageAt)}
                      </time>
                    )}
                    {conversation.unreadCount > 0 && (
                      <Badge
                        variant="default"
                        aria-label={`${conversation.unreadCount} mensajes sin leer`}
                      >
                        {conversation.unreadCount}
                      </Badge>
                    )}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      </section>
    </div>
  );
}
