import Link from "next/link";
import type { Metadata } from "next";
import {
  BellIcon,
  Building2Icon,
  CalendarClockIcon,
  ChevronRightIcon,
  EyeIcon,
  HeartIcon,
  MessageSquareIcon,
  PlusIcon,
  TrendingUpIcon,
  UserIcon,
} from "lucide-react";

import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/format";
import { loadActivityForUser } from "@/modules/dashboard/activity";
import { countFavoritesForUser } from "@/modules/favorites/service";
import { requireSession } from "@/modules/identity/session";
import { loadInbox } from "@/modules/messaging/service";
import { ownerPortfolioStats } from "@/modules/properties/service";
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

const number = new Intl.NumberFormat("es-CO");

export default async function PanelPage() {
  const session = await requireSession();
  const userId = session.user.id;

  const [
    portfolio,
    inbox,
    pendingVisits,
    favoriteCount,
    notifications,
    upcoming,
    activity,
  ] = await Promise.all([
    ownerPortfolioStats(userId),
    loadInbox(userId, 4),
    countPendingVisitsForHost(userId),
    countFavoritesForUser(userId),
    listNotificationsForUser(userId, 4),
    listUpcomingConfirmedVisits(userId),
    loadActivityForUser(userId),
  ]);

  const firstName = session.user.name.trim().split(/\s+/)[0] || "de nuevo";
  const unreadNotifications = notifications.filter((item) => !item.readAt);
  const activityMax = Math.max(
    1,
    ...activity.flatMap((day) => [day.messages, day.visits]),
  );
  const activityTotal = activity.reduce(
    (sum, day) => sum + day.messages + day.visits,
    0,
  );

  const stats = [
    {
      label: "Mis inmuebles",
      value: portfolio.total,
      note: `${portfolio.published} publicados`,
      icon: Building2Icon,
      href: "/panel/inmuebles",
    },
    {
      label: "Vistas acumuladas",
      value: portfolio.views,
      note: "En mis publicaciones",
      icon: EyeIcon,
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
      note: "En tus favoritos",
      icon: HeartIcon,
      href: "/panel/favoritos",
    },
  ];

  const statusBreakdown = [
    {
      label: "Publicadas",
      value: portfolio.published,
      href: "/panel/inmuebles?estado=publicadas",
    },
    {
      label: "En revisión",
      value: portfolio.review,
      href: "/panel/inmuebles?estado=revision",
    },
    {
      label: "Pausadas",
      value: portfolio.paused,
      href: "/panel/inmuebles?estado=pausadas",
    },
    {
      label: "Archivadas",
      value: portfolio.archived,
      href: "/panel/inmuebles?estado=archivadas",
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
        <div className="dash-head-actions">
          <Link
            href="/panel?perfil=1"
            data-slot="button"
            className={buttonClasses({ variant: "outline" })}
          >
            <UserIcon />
            Mi perfil
          </Link>
          <Link
            href="/panel/inmuebles/nuevo"
            data-slot="button"
            className={buttonClasses()}
          >
            <PlusIcon />
            Publicar vivienda
          </Link>
        </div>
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
            <p className="dash-stat-value">{number.format(stat.value)}</p>
            <span className="dash-stat-note">{stat.note}</span>
          </Link>
        ))}
      </div>

      <div className="dash-grid">
        <section
          className="dash-overview-card activity-card"
          aria-labelledby="dashboard-activity"
        >
          <header>
            <h2 id="dashboard-activity">
              <TrendingUpIcon size={17} aria-hidden="true" /> Actividad de los
              últimos 7 días
            </h2>
            <span className="activity-total">
              {activityTotal} {activityTotal === 1 ? "evento" : "eventos"}
            </span>
          </header>
          <div className="activity-chart" role="img" aria-label="Mensajes y visitas recibidas por día">
            {activity.map((day) => (
              <div key={day.date} className="activity-day">
                <div className="activity-bars">
                  <span
                    className="activity-bar"
                    data-kind="messages"
                    style={{
                      height: `${day.messages ? Math.max(8, (day.messages / activityMax) * 100) : 2}%`,
                    }}
                    title={`${day.messages} mensajes`}
                  />
                  <span
                    className="activity-bar"
                    data-kind="visits"
                    style={{
                      height: `${day.visits ? Math.max(8, (day.visits / activityMax) * 100) : 2}%`,
                    }}
                    title={`${day.visits} visitas`}
                  />
                </div>
                <span className="activity-day-label">{day.label}</span>
              </div>
            ))}
          </div>
          <div className="activity-legend">
            <span data-kind="messages">
              <i aria-hidden="true" /> Mensajes
            </span>
            <span data-kind="visits">
              <i aria-hidden="true" /> Visitas
            </span>
            <span className="activity-empty">
              {activityTotal === 0 ? "Sin movimiento todavía" : ""}
            </span>
          </div>
        </section>

        <section
          className="dash-overview-card"
          aria-labelledby="dashboard-properties"
        >
          <header>
            <h2 id="dashboard-properties">
              <Building2Icon size={17} aria-hidden="true" /> Mis publicaciones
            </h2>
            <Link href="/panel/inmuebles" className="text-link">
              Gestionar
            </Link>
          </header>
          <ul className="status-breakdown">
            {statusBreakdown.map((item) => (
              <li key={item.label}>
                <Link href={item.href}>
                  <span>{item.label}</span>
                  <strong>{number.format(item.value)}</strong>
                  <ChevronRightIcon size={15} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <p className="status-breakdown-note">
            {portfolio.favorites === 1
              ? "1 persona guardó una de tus viviendas."
              : `${number.format(portfolio.favorites)} personas guardaron tus viviendas.`}
          </p>
        </section>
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
              Notificaciones
              {unreadNotifications.length > 0 ? (
                <span className="dash-notif-badge">
                  {unreadNotifications.length}
                </span>
              ) : null}
            </CardTitle>
            <Link href="/panel/notificaciones" className="text-link">
              Ver todas
            </Link>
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
