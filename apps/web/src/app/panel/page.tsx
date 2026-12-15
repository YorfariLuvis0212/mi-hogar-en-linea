import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowDownRightIcon,
  ArrowUpRightIcon,
  BellIcon,
  Building2Icon,
  CalendarClockIcon,
  ChevronRightIcon,
  EyeIcon,
  HeartIcon,
  MessageSquareIcon,
  MinusIcon,
  PlusIcon,
  SearchIcon,
  TrendingUpIcon,
  UserIcon,
} from "lucide-react";

import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/format";
import { loadActivityForUser } from "@/modules/dashboard/activity";
import { countFavoritesForUser } from "@/modules/favorites/service";
import { getPanelProfile } from "@/modules/identity/profile";
import { requireSession } from "@/modules/identity/session";
import { loadInbox } from "@/modules/messaging/service";
import { ownerPortfolioStats } from "@/modules/properties/service";
import {
  countUnreadNotifications,
  listNotificationsForUser,
} from "@/modules/notifications/service";
import {
  countPendingVisitsForHost,
  countUpcomingVisitsForUser,
  listUpcomingConfirmedVisits,
} from "@/modules/visits/service";

export const metadata: Metadata = { title: "Resumen" };

const number = new Intl.NumberFormat("es-CO");
const dayFormatter = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "short",
  timeZone: "America/Bogota",
});
const dayFromKey = (key: string) => new Date(`${key}T12:00:00-05:00`);

const ownerQuickLinks = [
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

const seekerQuickLinks = [
  { href: "/inmuebles", label: "Explorar el catálogo", icon: SearchIcon },
  { href: "/panel/favoritos", label: "Ver guardadas", icon: HeartIcon },
  {
    href: "/panel/mensajes",
    label: "Revisar mensajes",
    icon: MessageSquareIcon,
  },
  { href: "/panel?perfil=1", label: "Actualizar mi perfil", icon: UserIcon },
];

export default async function PanelPage() {
  const session = await requireSession();
  const userId = session.user.id;

  const [
    profile,
    portfolio,
    inbox,
    pendingVisits,
    upcomingVisitCount,
    unreadNotifications,
    favoriteCount,
    notifications,
    upcoming,
    activityReport,
  ] = await Promise.all([
    getPanelProfile(userId),
    ownerPortfolioStats(userId),
    loadInbox(userId, 4),
    countPendingVisitsForHost(userId),
    countUpcomingVisitsForUser(userId),
    countUnreadNotifications(userId),
    countFavoritesForUser(userId),
    listNotificationsForUser(userId, 4),
    listUpcomingConfirmedVisits(userId),
    loadActivityForUser(userId),
  ]);

  const firstName = session.user.name.trim().split(/\s+/)[0] || "de nuevo";
  const hasPortfolio = portfolio.total > 0;
  // Una cuenta que solo busca arriendo y no ha publicado ve el panel de quien
  // busca vivienda, no métricas de vendedor en cero.
  const isSeeker = profile.intent === "RENT" && !hasPortfolio;
  const activity = activityReport.days;
  const activityMax = Math.max(
    1,
    ...activity.flatMap((day) => [day.messages, day.visits]),
  );
  const activityTotal = activityReport.total;
  const activityDelta = activityTotal - activityReport.previousTotal;
  const activityRange = `${dayFormatter.format(dayFromKey(activityReport.from))} – ${dayFormatter.format(dayFromKey(activityReport.to))}`;
  // El gráfico se apoya en el tooltip para dar cifras exactas; quien navega
  // sin puntero (o con lector de pantalla) las recibe en la descripción.
  const activitySummary = activity
    .map(
      (day) =>
        `${day.label}: ${day.messages} ${
          day.messages === 1 ? "mensaje" : "mensajes"
        } y ${day.visits} ${day.visits === 1 ? "visita" : "visitas"}`,
    )
    .join("; ");

  const focus = isSeeker
    ? inbox.unreadMessages > 0
      ? {
          key: "messages",
          icon: MessageSquareIcon,
          title: `${number.format(inbox.unreadMessages)} ${inbox.unreadMessages === 1 ? "mensaje sin leer" : "mensajes sin leer"}`,
          note: "Responde a quien publica la vivienda.",
          href: "/panel/mensajes",
          action: "Responder",
        }
      : upcomingVisitCount > 0
        ? {
            key: "visits",
            icon: CalendarClockIcon,
            title: `${number.format(upcomingVisitCount)} ${upcomingVisitCount === 1 ? "visita confirmada" : "visitas confirmadas"}`,
            note: "Revisa la fecha y el inmueble.",
            href: "/panel/visitas",
            action: "Ver agenda",
          }
        : null
    : pendingVisits > 0
      ? {
          key: "visits",
          icon: CalendarClockIcon,
          title: `${number.format(pendingVisits)} ${pendingVisits === 1 ? "solicitud de visita espera" : "solicitudes de visita esperan"} respuesta`,
          note: "Acepta o rechaza para que la persona sepa a qué atenerse.",
          href: "/panel/visitas",
          action: "Responder",
        }
      : portfolio.review > 0
        ? {
            key: "review",
            icon: Building2Icon,
            title: `${number.format(portfolio.review)} ${portfolio.review === 1 ? "publicación está" : "publicaciones están"} en revisión`,
            note: "Te avisamos en cuanto estén aprobadas.",
            href: "/panel/inmuebles?estado=revision",
            action: "Ver estado",
          }
        : null;

  const stats = isSeeker
    ? [
        {
          label: "Viviendas guardadas",
          value: favoriteCount,
          note: "En tus favoritos",
          icon: HeartIcon,
          href: "/panel/favoritos",
        },
        {
          label: "Mensajes sin leer",
          value: inbox.unreadMessages,
          note: "En tus conversaciones",
          icon: MessageSquareIcon,
          href: "/panel/mensajes",
        },
        {
          label: "Visitas acordadas",
          value: upcomingVisitCount,
          note: "Próximas en tu agenda",
          icon: CalendarClockIcon,
          href: "/panel/visitas",
        },
        {
          label: "Notificaciones sin leer",
          value: unreadNotifications,
          note: "Novedades de tu cuenta",
          icon: BellIcon,
          href: "/panel/notificaciones",
        },
      ]
    : [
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
          label: "Visitas por responder",
          value: pendingVisits,
          note: "Solicitudes recibidas",
          icon: CalendarClockIcon,
          href: "/panel/visitas",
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

  const quickLinks = isSeeker ? seekerQuickLinks : ownerQuickLinks;

  return (
    <div className="dash-stack">
      <header className="dash-page-head">
        <div>
          <h1>Hola, {firstName}</h1>
          <p>
            {isSeeker
              ? "Encuentra tu próximo hogar y sigue tus conversaciones desde aquí."
              : "Revisa tus publicaciones, mensajes y visitas desde un solo lugar."}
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
          {isSeeker ? (
            <Link
              href="/inmuebles"
              data-slot="button"
              className={buttonClasses()}
            >
              <SearchIcon />
              Buscar vivienda
            </Link>
          ) : (
            <Link
              href="/panel/inmuebles/nuevo"
              data-slot="button"
              className={buttonClasses()}
            >
              <PlusIcon />
              Publicar vivienda
            </Link>
          )}
        </div>
      </header>

      {focus ? (
        <section
          className="dash-focus"
          data-tone={focus.key}
          aria-label="Pendiente"
        >
          <span className="dash-focus-icon" aria-hidden="true">
            <focus.icon size={18} />
          </span>
          <div>
            <strong>{focus.title}</strong>
            <span>{focus.note}</span>
          </div>
          <Link className="dash-focus-action" href={focus.href}>
            {focus.action}
            <ArrowUpRightIcon size={15} aria-hidden="true" />
          </Link>
        </section>
      ) : null}

      <div className="dash-stat-grid" data-count={stats.length}>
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
          <p className="activity-range">
            Del {activityRange}
            <span
              className="activity-delta"
              data-direction={
                activityDelta > 0 ? "up" : activityDelta < 0 ? "down" : "flat"
              }
            >
              {activityDelta === 0 ? (
                <MinusIcon size={13} aria-hidden="true" />
              ) : activityDelta > 0 ? (
                <ArrowUpRightIcon size={13} aria-hidden="true" />
              ) : (
                <ArrowDownRightIcon size={13} aria-hidden="true" />
              )}
              {activityDelta === 0
                ? "Igual que los 7 días anteriores"
                : `${activityDelta > 0 ? "+" : "−"}${Math.abs(activityDelta)} frente a los 7 días anteriores`}
            </span>
          </p>
          <div className="activity-plot">
            <div className="activity-scale" aria-hidden="true">
              <span>{activityMax}</span>
              <span>0</span>
            </div>
            <div
              className="activity-chart"
              role="img"
              aria-label={`Mensajes y visitas recibidas del ${activityRange}. ${activitySummary}`}
            >
              {activity.map((day) => (
                <div key={day.date} className="activity-day">
                  <div className="activity-bars">
                    <span
                      className="activity-bar"
                      data-kind="messages"
                      style={{
                        height: `${day.messages ? Math.max(8, (day.messages / activityMax) * 100) : 2}%`,
                      }}
                      data-tip={`${day.label}: ${day.messages} ${day.messages === 1 ? "mensaje" : "mensajes"}`}
                    />
                    <span
                      className="activity-bar"
                      data-kind="visits"
                      style={{
                        height: `${day.visits ? Math.max(8, (day.visits / activityMax) * 100) : 2}%`,
                      }}
                      data-tip={`${day.label}: ${day.visits} ${day.visits === 1 ? "visita" : "visitas"}`}
                    />
                  </div>
                  <span className="activity-day-label">{day.label}</span>
                </div>
              ))}
            </div>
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

        {isSeeker ? (
          <section
            className="dash-overview-card dash-start-card"
            aria-labelledby="dashboard-discover"
          >
            <header>
              <h2 id="dashboard-discover">
                <SearchIcon size={17} aria-hidden="true" /> Buscar vivienda
              </h2>
              <Link href="/inmuebles" className="text-link">
                Ver catálogo
              </Link>
            </header>
            <p>
              Filtra por barrio, presupuesto y número de habitaciones. Cuando
              encuentres una, escribe a quien publica y agenda una visita.
            </p>
            <div className="dash-start-actions">
              <Link href="/inmuebles" className={buttonClasses()}>
                Explorar viviendas
                <ArrowUpRightIcon size={16} aria-hidden="true" />
              </Link>
              <Link href="/panel/favoritos" className="text-link">
                Ver guardadas
              </Link>
            </div>
            <p className="dash-start-note">
              La dirección exacta se comparte en privado, nunca en el listado.
            </p>
          </section>
        ) : hasPortfolio ? (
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
        ) : (
          <section
            className="dash-overview-card dash-start-card"
            aria-labelledby="dashboard-first-property"
          >
            <header>
              <h2 id="dashboard-first-property">
                <Building2Icon size={17} aria-hidden="true" /> Publica tu
                primera vivienda
              </h2>
            </header>
            <p>
              Publicar es gratis. Cuéntanos qué arriendas, sube fotos y recibe
              mensajes de personas interesadas.
            </p>
            <div className="dash-start-actions">
              <Link href="/panel/inmuebles/nuevo" className={buttonClasses()}>
                <PlusIcon size={16} aria-hidden="true" />
                Crear publicación
              </Link>
              <Link href="/como-funciona" className="text-link">
                Cómo funciona
              </Link>
            </div>
            <p className="dash-start-note">
              La dirección exacta solo se comparte con quienes te escriben.
            </p>
          </section>
        )}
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
            <p>
              {isSeeker
                ? "Cuando escribas a quien publica una vivienda, la conversación aparecerá aquí."
                : "Aquí verás las conversaciones que inicies o recibas."}
            </p>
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
            <p>
              {isSeeker
                ? "Agenda una visita desde la ficha de la vivienda y la verás aquí."
                : "Las visitas confirmadas con fecha aparecerán aquí."}
            </p>
          )}
        </section>
      </div>

      <div className="dash-grid">
        <Card>
          <CardHeader className="grid-cols-[1fr_auto] items-center">
            <CardTitle className="flex items-center gap-2 text-base">
              <BellIcon className="text-primary size-4" aria-hidden="true" />
              Notificaciones
              {unreadNotifications > 0 ? (
                <span className="dash-notif-badge">
                  {unreadNotifications > 9 ? "9+" : unreadNotifications}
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
