import type { Metadata } from "next";
import Link from "next/link";
import {
  BellIcon,
  CalendarClockIcon,
  ChevronRightIcon,
  CheckIcon,
  MessageSquareIcon,
  ShieldCheckIcon,
} from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format";
import { requireSession } from "@/modules/identity/session";
import { first } from "@/modules/properties/public-search";
import {
  markNotificationReadAction,
  markNotificationsReadAction,
} from "@/modules/notifications/actions";
import {
  countUnreadNotifications,
  listNotificationsForUser,
  type NotificationItem,
} from "@/modules/notifications/service";

export const metadata: Metadata = {
  title: "Notificaciones",
  robots: { index: false, follow: false },
};

const typeIcons = {
  MESSAGE: MessageSquareIcon,
  VISIT: CalendarClockIcon,
  MODERATION: ShieldCheckIcon,
  SYSTEM: BellIcon,
} as const;

function iconFor(type: string) {
  return typeIcons[type as keyof typeof typeIcons] ?? BellIcon;
}

/** Agrupa las notificaciones por día para que la lista se lea de un vistazo. */
function groupByDay(items: NotificationItem[]) {
  const groups = new Map<string, NotificationItem[]>();
  for (const item of items) {
    const date = new Date(item.createdAt);
    const key = new Intl.DateTimeFormat("es-CO", {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "America/Bogota",
    }).format(date);
    const key2 = key.charAt(0).toUpperCase() + key.slice(1);
    const bucket = groups.get(key2);
    if (bucket) bucket.push(item);
    else groups.set(key2, [item]);
  }
  return [...groups.entries()];
}

export default async function NotificationsPage({
  searchParams,
}: PageProps<"/panel/notificaciones">) {
  const session = await requireSession();
  const params = await searchParams;
  const unreadOnly = first(params, "filtro") === "sin-leer";

  const [items, unread] = await Promise.all([
    listNotificationsForUser(session.user.id, 80, unreadOnly),
    countUnreadNotifications(session.user.id),
  ]);

  const filters = [
    { id: "todas", label: "Todas", href: "/panel/notificaciones" },
    {
      id: "sin-leer",
      label: "Sin leer",
      href: "/panel/notificaciones?filtro=sin-leer",
    },
  ];

  return (
    <div className="dash-stack notif-page">
      <header className="dash-page-head">
        <div>
          <p className="section-kicker">Actividad</p>
          <h1>Notificaciones</h1>
          <p>
            Mensajes, visitas y avisos de tu cuenta en un solo lugar.
            {unread > 0
              ? ` Tienes ${unread} ${unread === 1 ? "pendiente" : "pendientes"} por leer.`
              : " Estás al día."}
          </p>
        </div>
        {unread > 0 ? (
          <form action={markNotificationsReadAction}>
            <Button type="submit" variant="outline">
              <CheckIcon size={16} aria-hidden="true" />
              Marcar todas como leídas
            </Button>
          </form>
        ) : null}
      </header>

      <nav className="notif-filters" aria-label="Filtrar notificaciones">
        {filters.map((filter) => {
          const active = unreadOnly === (filter.id === "sin-leer");
          return (
            <Link
              key={filter.id}
              href={filter.href}
              className="notif-filter"
              data-active={active || undefined}
              aria-current={active ? "page" : undefined}
            >
              {filter.label}
              {filter.id === "sin-leer" && unread > 0 ? (
                <span className="notif-filter-count">{unread}</span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      {items.length === 0 ? (
        <EmptyState
          icon={<BellIcon className="size-5" aria-hidden="true" />}
          title={
            unreadOnly ? "No tienes nada sin leer" : "Aún no hay notificaciones"
          }
          description={
            unreadOnly
              ? "Cuando llegue un mensaje o una visita nueva, aparecerá aquí."
              : "Te avisaremos cuando alguien te escriba, solicite una visita o cambie el estado de tu cuenta."
          }
        />
      ) : (
        <div className="notif-days">
          {groupByDay(items).map(([day, dayItems]) => (
            <section key={day} className="notif-day" aria-label={day}>
              <h2 className="notif-day-title">{day}</h2>
              <ul className="notif-list">
                {dayItems.map((item) => {
                  const Icon = iconFor(item.type);
                  const isUnread = !item.readAt;
                  return (
                    <li
                      key={item.id}
                      className="notif-row"
                      data-unread={isUnread || undefined}
                    >
                      <span className="notif-icon" data-type={item.type}>
                        <Icon size={18} aria-hidden="true" />
                      </span>
                      <div className="notif-copy">
                        <p className="notif-title">
                          {item.title}
                          {isUnread ? (
                            <span className="notif-new" aria-label="Sin leer">
                              Nueva
                            </span>
                          ) : null}
                        </p>
                        {item.body ? (
                          <p className="notif-body">{item.body}</p>
                        ) : null}
                        <time dateTime={item.createdAt}>
                          {formatDateTime(item.createdAt)}
                        </time>
                      </div>
                      <div className="notif-actions">
                        {item.link ? (
                          <Link href={item.link} className="notif-open">
                            Abrir
                            <ChevronRightIcon
                              size={15}
                              aria-hidden="true"
                            />
                          </Link>
                        ) : null}
                        {isUnread ? (
                          <form action={markNotificationReadAction}>
                            <input type="hidden" name="id" value={item.id} />
                            <button
                              type="submit"
                              className="notif-mark text-link"
                            >
                              Marcar leída
                            </button>
                          </form>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
