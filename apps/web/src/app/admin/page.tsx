import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Eye,
  Flag,
  ShieldAlert,
  Users,
} from "lucide-react";
import Link from "next/link";

import {
  AdminActivity,
  AdminNeighborhoods,
  AdminPeriodMetrics,
} from "@/modules/admin/analytics-view";
import { adminPeriods, loadAdminAnalytics } from "@/modules/admin/analytics";
import { QueueSummary } from "@/modules/admin/queue-view";
import { loadAdminOverview } from "@/modules/admin/queues";
import { requireRole } from "@/modules/identity/session";
import { first } from "@/modules/properties/public-search";

const number = new Intl.NumberFormat("es-CO");

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  await requireRole("ADMIN");
  const requested = first(await searchParams, "periodo");
  const days =
    adminPeriods.find((period) => String(period) === requested) ?? 30;
  const [data, analytics] = await Promise.all([
    loadAdminOverview(),
    loadAdminAnalytics(days),
  ]);
  const metrics = [
    {
      label: "Publicaciones pendientes",
      total: data.pendingCount,
      href: "/admin/publicaciones",
      icon: Building2,
    },
    {
      label: "Reportes por resolver",
      total: data.reportCount,
      href: "/admin/reportes",
      icon: Flag,
    },
    {
      label: "Viviendas visibles",
      total: analytics.visible,
      href: "/inmuebles",
      icon: Eye,
    },
    {
      label: "Cuentas registradas",
      total: data.userCount,
      href: "/admin/usuarios",
      icon: Users,
    },
    {
      label: "Inmobiliarias por verificar",
      total: data.pendingAgencies,
      href: "/admin/usuarios?tipo=por-verificar",
      icon: BadgeCheck,
    },
    {
      label: "Cuentas suspendidas",
      total: data.suspendedCount,
      href: "/admin/usuarios?estado=suspendidas",
      icon: ShieldAlert,
    },
  ];

  return (
    <div className="admin-workspace">
      <header className="dash-page-head admin-page-head">
        <div>
          <h1>Resumen de administración</h1>
          <p>Abre un caso pendiente y revisa la actividad de la plataforma.</p>
        </div>
      </header>

      <section
        className="admin-metric-section"
        aria-labelledby="admin-operational-title"
      >
        <header className="admin-section-heading">
          <h2 id="admin-operational-title">Bandejas de trabajo</h2>
        </header>
        <div className="admin-metrics">
          {metrics.map(({ label, total, href, icon: Icon }) => (
            <Link key={href} href={href} className="admin-metric">
              <span className="admin-metric-icon">
                <Icon size={18} aria-hidden="true" />
              </span>
              <span>
                <span className="admin-metric-label">{label}</span>
                <strong>{number.format(total)}</strong>
              </span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
      <div className="admin-overview">
        <QueueSummary
          title="Publicaciones por revisar"
          href="/admin/publicaciones"
          openParam="publicacion"
          rows={data.publications}
          subject="Publicación"
          date="En cola desde"
          empty="La bandeja de publicaciones está al día."
        />
        <QueueSummary
          title="Reportes por atender"
          href="/admin/reportes"
          openParam="reporte"
          rows={data.reports}
          subject="Elemento reportado"
          date="Recibido"
          empty="No hay reportes por resolver."
        />
      </div>
      <section
        className="admin-workspace"
        aria-labelledby="admin-analytics-title"
      >
        <header className="dash-page-head admin-page-head">
          <div>
            <h2 id="admin-analytics-title">Actividad de la plataforma</h2>
          </div>
          <nav
            className="admin-period-control"
            aria-label="Periodo de actividad"
          >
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
        <AdminPeriodMetrics metrics={analytics.metrics} />
        <div className="admin-analysis">
          <AdminActivity
            metrics={analytics.metrics}
            buckets={analytics.buckets}
          />
          <AdminNeighborhoods
            neighborhoods={analytics.neighborhoods}
            visible={analytics.visible}
          />
        </div>
      </section>
    </div>
  );
}
