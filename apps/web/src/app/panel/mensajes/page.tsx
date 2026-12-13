import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ChevronRight,
  ImageOff,
  MessageSquareIcon,
} from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { AppAvatar } from "@/components/ui/app-avatar";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatListTimestamp } from "@/lib/format";
import { verifiedPhoto } from "@/lib/verified-media";
import { requireSession } from "@/modules/identity/session";
import { MessageComposer } from "@/modules/messaging/message-composer";
import { MessageThread } from "@/modules/messaging/message-thread";
import {
  getConversationView,
  listConversationsForUser,
  markConversationRead,
} from "@/modules/messaging/service";
import { first } from "@/modules/properties/public-search";

export const metadata: Metadata = { title: "Mensajes" };

export default async function MessagesPage({
  searchParams,
}: PageProps<"/panel/mensajes">) {
  const session = await requireSession();
  const params = await searchParams;
  const selectedId = first(params, "conversacion");
  if (selectedId && selectedId.length > 100) notFound();

  const conversation = selectedId
    ? await getConversationView(selectedId, session.user.id)
    : null;
  if (selectedId && !conversation) notFound();

  if (conversation) {
    await markConversationRead(conversation.id, session.user.id);
  }
  const conversations = await listConversationsForUser(session.user.id);

  const others = conversation?.participants.filter(
    (participant) => participant.id !== session.user.id,
  );
  const contact = others?.[0];
  const title =
    others?.map((participant) => participant.name).join(", ") || "Conversación";

  return (
    <div
      className="dash-stack messages-page"
      data-conversation={conversation ? "open" : "closed"}
    >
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

      {conversations.length === 0 ? (
        <EmptyState
          icon={<MessageSquareIcon className="size-5" aria-hidden="true" />}
          title="No tienes conversaciones"
          description="Las conversaciones aparecen aquí cuando contactas a un anunciante o alguien te escribe."
        />
      ) : (
        <div
          className="message-workspace"
          data-conversation={conversation ? "open" : "closed"}
        >
          <section className="message-inbox" aria-label="Conversaciones">
            <ul className="message-list">
              {conversations.map((item) => {
                const itemContact = item.otherParticipant;
                const active = conversation?.id === item.id;
                return (
                  <li key={item.id}>
                    <Link
                      href={`/panel/mensajes?conversacion=${encodeURIComponent(item.id)}`}
                      className="message-row"
                      data-active={active || undefined}
                      aria-current={active ? "true" : undefined}
                    >
                      <AppAvatar
                        seed={itemContact?.id ?? item.id}
                        name={itemContact?.name ?? "Participante"}
                        label=""
                        size={44}
                        photo={verifiedPhoto(itemContact?.image ?? null)?.src}
                      />
                      <div className="message-row-content">
                        <p className="message-name">
                          {itemContact?.name ?? "Participante"}
                        </p>
                        <p className="message-property">
                          {item.propertyTitle}
                        </p>
                        <p className="message-preview">
                          {item.lastMessage ?? "Sin mensajes todavía"}
                        </p>
                      </div>
                      <div className="message-row-meta">
                        {item.lastMessageAt && (
                          <time dateTime={item.lastMessageAt}>
                            {formatListTimestamp(item.lastMessageAt)}
                          </time>
                        )}
                        {item.unreadCount > 0 && (
                          <Badge
                            variant="default"
                            aria-label={`${item.unreadCount} mensajes sin leer`}
                          >
                            {item.unreadCount}
                          </Badge>
                        )}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="message-conversation" aria-label="Conversación">
            {conversation ? (
              <>
                <header className="conversation-header">
                  <Link href="/panel/mensajes" className="message-back">
                    <ArrowLeft size={16} aria-hidden="true" /> Conversaciones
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
                      <h2>{title}</h2>
                      <p className="conversation-private">
                        Conversación privada sobre este inmueble
                      </p>
                    </div>
                  </div>
                </header>

                <Link
                  href={`/propiedades/${conversation.propertyId}`}
                  className="conversation-property"
                >
                  <span className="conversation-property-photo">
                    {conversation.propertyCover ? (
                      <Image
                        src={conversation.propertyCover}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <ImageOff size={18} aria-hidden="true" />
                    )}
                  </span>
                  <span className="conversation-property-copy">
                    <small>Inmueble</small>
                    <strong>{conversation.propertyTitle}</strong>
                    <span>
                      {formatCurrency(conversation.propertyPrice)} /mes ·{" "}
                      {conversation.neighborhood}, {conversation.city}
                    </span>
                  </span>
                  <ChevronRight
                    className="conversation-property-chevron"
                    size={17}
                    aria-hidden="true"
                  />
                </Link>

                <MessageThread
                  conversationId={conversation.id}
                  messages={conversation.messages}
                />

                <MessageComposer conversationId={conversation.id} />
              </>
            ) : (
              <div className="message-placeholder">
                <MessageSquareIcon size={22} aria-hidden="true" />
                <h2>Selecciona una conversación</h2>
                <p>
                  Elige una conversación de la lista para leerla y responder sin
                  salir de la bandeja.
                </p>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
