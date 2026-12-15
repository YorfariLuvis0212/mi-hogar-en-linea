import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Flag,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";

import { formatDateTime, formatRelative } from "@/lib/format";
import { adminPeriods } from "@/modules/admin/analytics";
import {
  AdminActivity,
  AdminPeriodMetrics,
} from "@/modules/admin/analytics-view";
import type { AdminDashboard } from "@/modules/admin/dashboard";
import { QueueSummary } from "@/modules/admin/queue-view";

const number = new Intl.NumberFormat("es-CO");
const dayMs = 86_400_000;

function waitingDays(date: Date | null) {
  if (!date) return null;
  const days = Math.floor((Date.now() - date.getTime()) / dayMs);
  if (days <= 0) return "hoy";
  if (days === 1) return "1 día";
  return `${days} días`;
}

function waitingSentence(date: Date | null, empty: string) {
  const days = waitingDays(date);
  if (!days) return empty;
  return days === "hoy"
    ? "La más antigua ingresó hoy."
    : `La más antigua lleva ${days} en cola.`;
}

function toneFor(count: number, base: string) {
  return count > 0 ? base : "calm";
}

export function AdminDashboardView({
  data,
  days,
}: {
  data: AdminDashboard;
  days: (typeof adminPeriods)[number];
}) {
  const { overview, analytics, delay, moderation, accounts, resolution } = data;
  const pendingSlice = moderation.rows.find(
    (row) => row.status === "PENDING_REVIEW",
  );
  const pendingTotal = pendingSlice?.total ?? 0;
  const verificationRate = accounts.agencies
    ? Math.round((accounts.verifiedAgencies / accounts.agencies) * 100)
    : 0;
  const reasonsMax = Math.max(
    1,
    ...data.reportReasons.map(({ total }) => total),
  );

  const priorities = [
    {
      id: "publicaciones",
      label: "Publicaciones pendientes",
      count: overview.pendingCount,
      href: "/admin/publicaciones?estado=pendientes",
      icon: Building2,
      tone: toneFor(overview.pendingCount, "warning"),
      hint:
        overview.pendingCount > 0
          ? `La más antigua: ${waitingDays(delay.pendingSince)}`
          : "Bandeja al día",
    },
    {
      id: "reportes",
      label: "Reportes por atender",
      count: overview.reportCount,
      href: "/admin/reportes?estado=abiertos",
      icon: Flag,
      tone: toneFor(overview.reportCount, "danger"),
      hint:
        overview.reportCount > 0
          ? `El más antiguo: ${waitingDays(delay.reportSince)}`
          : "Sin casos abiertos",
    },
    {
      id: "inmobiliarias",
      label: "Inmobiliarias por verificar",
      count: overview.pendingAgencies,
      href: "/admin/usuarios?tipo=por-verificar",
      icon: BadgeCheck,
      tone: toneFor(overview.pendingAgencies, "accent"),
      hint:
        overview.pendingAgencies > 0
          ? "Revisa razón social y NIT"
          : "Todas verificadas",
    },
    {
      id: "suspendidas",
      label: "Cuentas suspendidas",
      count: overview.suspendedCount,
      href: "/admin/usuarios?estado=suspendidas",
      icon: ShieldAlert,
      tone: toneFor(overview.suspendedCount, "danger"),
      hint:
        overview.suspendedCount > 0
          ? "Revisa si corresponde reactivar"
          : "Ninguna cuenta bloqueada",
    },
  ] as const;

  return (
    <div className="admin-workspace admin-dashboard">
      <header className="dash-page-head admin-page-head admin-dashboard-head">
        <div>
          <h1>Resumen de administración</h1>
          <p>
            Modera publicaciones, atiende reportes y protege la confianza de la
            plataforma.
          </p>
        </div>
        <nav className="admin-period-control" aria-label="Periodo de actividad">
          {adminPeriods.map((period) => (
            <Link
              key={period}
              scroll={false}
              href={`/admin?periodo=${period}`}
              aria-current={period === days ? "page" : undefined}
            >
              {period} días
            </Link>
          ))}
        </nav>
      </header>

      <section
        className="admin-attention"
        aria-labelledby="admin-attention-title"
      >
        <header className="admin-section-heading">
          <div>
            <h2 id="admin-attention-title">Requiere tu atención</h2>
            <p>Colas abiertas de moderación y confianza.</p>
          </div>
        </header>
        <div className="admin-attention-grid">
          {priorities.map(
            ({ id, label, count, href, icon: Icon, tone, hint }) => (
              <Link
                key={id}
                href={href}
                className="admin-attention-card"
                data-tone={tone}
              >
                <span className="admin-attention-icon">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span className="admin-attention-copy">
                  <span className="admin-attention-label">{label}</span>
                  <strong>{number.format(count)}</strong>
                  <span className="admin-attention-meta">{hint}</span>
                </span>
                <ArrowRight
                  className="admin-attention-go"
                  size={16}
                  aria-hidden="true"
                />
              </Link>
            ),
          )}
        </div>
      </section>

      <div className="admin-overview">
        <QueueSummary
          title="Publicaciones por revisar"
          href="/admin/publicaciones"
          openParam="publicacion"
          rows={overview.publications}
          subject="Publicación"
          date="En cola desde"
          empty="La bandeja de publicaciones está al día."
        />
        <QueueSummary
          title="Reportes por atender"
          href="/admin/reportes"
          openParam="reporte"
          rows={overview.reports}
          subject="Elemento reportado"
          date="Recibido"
          empty="No hay reportes por resolver."
        />
      </div>

      <section className="admin-health" aria-labelledby="admin-health-title">
        <header className="admin-section-heading">
          <div>
            <h2 id="admin-health-title">Salud de la plataforma</h2>
            <p>
              Moderación, casos abiertos y confianza de las cuentas, sin
              métricas de vendedor.
            </p>
          </div>
        </header>
        <div className="admin-health-grid">
          <article className="admin-health-card">
            <header className="admin-health-head">
              <span className="admin-health-icon" data-tone="warning">
                <ShieldCheck size={18} aria-hidden="true" />
              </span>
              <div>
                <h3>Moderación</h3>
                <p>Cómo está el catálogo hoy</p>
              </div>
            </header>
            <div className="admin-health-figure">
              <strong>{number.format(pendingTotal)}</strong>
              <span>por revisar</span>
            </div>
            <p className="admin-health-note">
              {pendingTotal > 0
                ? waitingSentence(delay.pendingSince, "Sin pendientes.")
                : "La bandeja de publicaciones está al día."}
            </p>
            <div
              className="admin-stack-bar"
              role="img"
              aria-label={`Distribución de ${number.format(moderation.total)} publicaciones por estado de moderación`}
            >
              {moderation.rows.map((row) => (
                <span
                  key={row.status}
                  data-status={row.status}
                  style={{
                    width: `${moderation.total ? (row.total / moderation.total) * 100 : 0}%`,
                  }}
                />
              ))}
            </div>
            <ul className="admin-health-legend">
              {moderation.rows.map((row) => (
                <li key={row.status}>
                  <i data-status={row.status} aria-hidden="true" />
                  <span>{row.label}</span>
                  <strong>{number.format(row.total)}</strong>
                </li>
              ))}
            </ul>
            <Link
              href="/admin/publicaciones?estado=pendientes"
              className="admin-health-link"
            >
              Revisar publicaciones
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </article>

          <article className="admin-health-card">
            <header className="admin-health-head">
              <span className="admin-health-icon" data-tone="danger">
                <Flag size={18} aria-hidden="true" />
              </span>
              <div>
                <h3>Reportes</h3>
                <p>Atención de casos y motivos</p>
              </div>
            </header>
            <div className="admin-health-figure">
              <strong>{number.format(overview.reportCount)}</strong>
              <span>por atender</span>
            </div>
            <p className="admin-health-note">
              {waitingSentence(delay.reportSince, "No hay reportes abiertos.")}
            </p>
            <dl className="admin-health-facts">
              <div>
                <dt>
                  <CheckCircle2 size={14} aria-hidden="true" /> Resueltos (
                  {days} días)
                </dt>
                <dd>{number.format(resolution.resolved)}</dd>
              </div>
              <div>
                <dt>
                  <Clock3 size={14} aria-hidden="true" /> Tiempo medio
                </dt>
                <dd>
                  {resolution.averageDays === null
                    ? "—"
                    : `${resolution.averageDays.toFixed(1)} días`}
                </dd>
              </div>
            </dl>
            {data.reportReasons.length > 0 ? (
              <ul className="admin-reason-list">
                {data.reportReasons.map(({ reason, total }) => (
                  <li key={reason}>
                    <div>
                      <span>{reason}</span>
                      <strong>{number.format(total)}</strong>
                    </div>
                    <span className="admin-reason-track" aria-hidden="true">
                      <i style={{ width: `${(total / reasonsMax) * 100}%` }} />
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="admin-health-empty">
                Sin motivos pendientes por agrupar.
              </p>
            )}
            <Link
              href="/admin/reportes?estado=abiertos"
              className="admin-health-link"
            >
              Atender reportes
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </article>

          <article className="admin-health-card">
            <header className="admin-health-head">
              <span className="admin-health-icon" data-tone="accent">
                <Users size={18} aria-hidden="true" />
              </span>
              <div>
                <h3>Cuentas y confianza</h3>
                <p>Verificación de inmobiliarias</p>
              </div>
            </header>
            <div className="admin-health-figure">
              <strong>{verificationRate}%</strong>
              <span>inmobiliarias verificadas</span>
            </div>
            <div
              className="admin-trust-bar"
              role="img"
              aria-label={`${accounts.verifiedAgencies} de ${accounts.agencies} inmobiliarias verificadas`}
            >
              <i style={{ width: `${verificationRate}%` }} />
            </div>
            <dl className="admin-health-facts">
              <div>
                <dt>Personas</dt>
                <dd>{number.format(accounts.people)}</dd>
              </div>
              <div>
                <dt>Inmobiliarias</dt>
                <dd>{number.format(accounts.agencies)}</dd>
              </div>
              <div>
                <dt>Por verificar</dt>
                <dd>{number.format(accounts.pendingVerification)}</dd>
              </div>
              <div>
                <dt>Suspendidas</dt>
                <dd>{number.format(accounts.suspended)}</dd>
              </div>
            </dl>
            <p className="admin-health-note">
              {number.format(accounts.active)} cuentas activas en la plataforma.
            </p>
            <Link
              href="/admin/usuarios?tipo=por-verificar"
              className="admin-health-link"
            >
              Gestionar cuentas
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </article>
        </div>
      </section>

      <section
        className="admin-activity-section"
        aria-labelledby="admin-activity-section-title"
      >
        <header className="admin-section-heading">
          <div>
            <h2 id="admin-activity-section-title">
              Actividad de la plataforma
            </h2>
            <p>
              Altas, publicaciones, visitas y reportes del{" "}
              {analytics.range.from} al {analytics.range.to} ({days} días).
            </p>
          </div>
        </header>
        <AdminPeriodMetrics metrics={analytics.metrics} />
        <div className="admin-analysis">
          <AdminActivity
            metrics={analytics.metrics}
            buckets={analytics.buckets}
          />
          <section
            className="admin-card admin-team"
            aria-labelledby="admin-team-title"
          >
            <header className="admin-card-head">
              <h2 id="admin-team-title">Decisiones recientes del equipo</h2>
              <Link href="/admin/auditoria" className="admin-card-link">
                Ver auditoría
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </header>
            {data.audits.length > 0 ? (
              <ol className="admin-team-list">
                {data.audits.map((entry) => (
                  <li key={entry.id}>
                    <span className="admin-team-dot" aria-hidden="true">
                      <CalendarClock size={14} />
                    </span>
                    <div>
                      <p>{entry.actionLabel}</p>
                      <span>
                        {entry.entityLabel} · {entry.actor}
                      </span>
                      {entry.note ? <small>{entry.note}</small> : null}
                    </div>
                    <time
                      dateTime={entry.createdAt.toISOString()}
                      data-tip={formatDateTime(entry.createdAt)}
                    >
                      {formatRelative(entry.createdAt)}
                    </time>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="admin-empty">
                Todavía no hay decisiones registradas por el equipo.
              </p>
            )}
          </section>
        </div>
      </section>
    </div>
  );
}
