import Link from "next/link";
import type { Metadata } from "next";
import {
  BellIcon,
  Building2Icon,
  CalendarClockIcon,
  ChevronRightIcon,
  HeartIcon,
  MessageSquareIcon,
  PlusIcon,
  UserIcon,
} from "lucide-react";

import { Button, buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/format";
import { countFavoritesForUser } from "@/modules/favorites/service";
import { requireSession } from "@/modules/identity/session";
import { loadInbox } from "@/modules/messaging/service";
import { countPropertiesByOwner } from "@/modules/properties/service";
import { markNotificationsReadAction } from "@/modules/notifications/actions";
import { listNotificationsForUser } from "@/modules/notifications/service";
import {
  countPendingVisitsForHost,
  listUpcomingConfirmedVisits,
} from "@/modules/visits/service";

export const metadata: Metadata = { title: "Resumen" };

const quickLinks = [
  {
    href: "/panel/inmuebles/nuevo",
    label: "Publicar una vivienda",
    icon: Building2Icon,
  },
  {
    href: "/panel/mensajes",
    label: "Responder mensajes",
    icon: MessageSquareIcon,
  },
  {
    href: "/panel/visitas",
    label: "Revisar visitas",
    icon: CalendarClockIcon,
  },
  {
    href: "/panel?perfil=1",
    label: "Actualizar mi perfil",
    icon: UserIcon,
  },
];

export default async function PanelPage() {
  const session = await requireSession();
  const userId = session.user.id;

  const [
    propertyCount,
    inbox,
    pendingVisits,
    favoriteCount,
    notifications,
    upcoming,
  ] = await Promise.all([
    countPropertiesByOwner(userId),
    loadInbox(userId, 4),
    countPendingVisitsForHost(userId),
    countFavoritesForUser(userId),
    listNotificationsForUser(userId, 6),
    listUpcomingConfirmedVisits(userId),
  ]);

  const firstName = session.user.name.trim().split(/\s+/)[0] || "de nuevo";

  const stats = [
    {
      label: "Mis inmuebles",
      value: propertyCount,
      note: "En tu cuenta",
      icon: Building2Icon,
      href: "/panel/inmuebles",
    },
    {
      label: "Mensajes sin leer",
      value: inbox.unreadMessages,
      note: "Por leer en tu bandeja",
      icon: MessageSquareIcon,
      href: "/panel/mensajes",
    },
    {
      label: "Visitas pendientes",
      value: pendingVisits,
      note: "Por responder",
      icon: CalendarClockIcon,
      href: "/panel/visitas",
    },
    {
      label: "Viviendas guardadas",
      value: favoriteCount,
      note: "En favoritos",
      icon: HeartIcon,
      href: "/panel/favoritos",
    },
  ];

  return (
    <div className="dash-stack">
      <header className="dash-page-head">
        <div>
          <p className="section-kicker">Tu cuenta</p>
          <h1>Hola, {firstName}</h1>
          <p>
            Revisa tus publicaciones, mensajes y visitas desde un solo lugar.
          </p>
        </div>
        <Link
          href="/panel/inmuebles/nuevo"
          data-slot="button"
          className={buttonClasses()}
        >
          <PlusIcon />
          Publicar vivienda
        </Link>
      </header>

      <div className="dash-stat-grid">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="dash-stat">
            <span className="dash-stat-top">
              {stat.label}
              <span className="dash-stat-icon">
                <stat.icon className="size-4" aria-hidden="true" />
              </span>
            </span>
            <p className="dash-stat-value">{stat.value}</p>
            <span className="dash-stat-note">{stat.note}</span>
          </Link>
        ))}
      </div>

      <div className="dash-grid dash-overview-grid">
        <section
          className="dash-overview-card"
          aria-labelledby="dashboard-inbox"
        >
          <header>
            <h2 id="dashboard-inbox">
              <MessageSquareIcon size={17} aria-hidden="true" /> Conversaciones
              recientes
            </h2>
            <Link href="/panel/mensajes" className="text-link">
              Ver mensajes
            </Link>
          </header>
          {inbox.conversations.length ? (
            <ul>
              {inbox.conversations.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/panel/mensajes?conversacion=${encodeURIComponent(item.id)}`}
                  >
                    <span>
                      <strong>
                        {item.otherParticipant?.name ?? item.propertyTitle}
                      </strong>
                      <small>{item.lastMessage ?? item.propertyTitle}</small>
                    </span>
                    {item.unreadCount > 0 && (
                      <span className="dash-overview-unread">
                        {item.unreadCount} sin leer
                      </span>
                    )}
                    <ChevronRightIcon size={16} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>Aquí verás las conversaciones que inicies o recibas.</p>
          )}
        </section>
        <section
          className="dash-overview-card"
          aria-labelledby="dashboard-visits"
        >
          <header>
            <h2 id="dashboard-visits">
              <CalendarClockIcon size={17} aria-hidden="true" /> Próximas
              visitas
            </h2>
            <Link href="/panel/visitas" className="text-link">
              Ver agenda
            </Link>
          </header>
          {upcoming.length ? (
            <ul>
              {upcoming.map((visit) => (
                <li key={visit.id}>
                  <div>
                    <span>
                      <strong>{visit.property.title}</strong>
                      {visit.scheduledAt && (
                        <time dateTime={visit.scheduledAt.toISOString()}>
                          {formatDateTime(visit.scheduledAt)}
                        </time>
                      )}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p>Las visitas confirmadas con fecha aparecerán aquí.</p>
          )}
        </section>
      </div>

      <div className="dash-grid">
        <Card>
          <CardHeader className="grid-cols-[1fr_auto] items-center">
            <CardTitle className="flex items-center gap-2 text-base">
              <BellIcon className="text-primary size-4" aria-hidden="true" />
              Actividad reciente
            </CardTitle>
            {notifications.some((item) => !item.readAt) ? (
              <form action={markNotificationsReadAction}>
                <Button type="submit" variant="ghost" size="sm">
                  Marcar como leídas
                </Button>
              </form>
            ) : null}
          </CardHeader>
          <CardContent>
            {notifications.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No tienes notificaciones por ahora. Cuando alguien te escriba o
                solicite una visita, lo verás aquí.
              </p>
            ) : (
              <ul className="dash-notif-list">
                {notifications.map((item) => (
                  <li key={item.id} className="dash-notif">
                    <span
                      className="dash-notif-dot"
                      data-unread={item.readAt ? undefined : "true"}
                      aria-hidden="true"
                    />
                    <div className="dash-notif-body">
                      <p>{item.title}</p>
                      {item.body ? <span>{item.body}</span> : null}
                      <time dateTime={item.createdAt}>
                        {formatDateTime(item.createdAt)}
                      </time>
                    </div>
                    {item.link ? (
                      <Link
                        className="dash-notif-link"
                        href={item.link}
                        aria-label={`Ver: ${item.title}`}
                      >
                        Ver
                        <ChevronRightIcon size={15} aria-hidden="true" />
                      </Link>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Accesos rápidos</CardTitle>
          </CardHeader>
          <CardContent>
            <nav className="dash-quick-list" aria-label="Accesos rápidos">
              {quickLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="dash-quick-link"
                >
                  <link.icon className="size-4" aria-hidden="true" />
                  {link.label}
                  <ChevronRightIcon
                    className="ml-auto size-4"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </nav>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
