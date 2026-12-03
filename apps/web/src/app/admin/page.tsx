import { prisma, type Prisma, type ReportTargetType } from "@mh/database";
import {
  Building2Icon,
  ChevronDownIcon,
  FlagIcon,
  ShieldCheckIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { buttonClasses } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { requireRole } from "@/modules/identity/session";

export const metadata: Metadata = {
  title: "Administración",
  robots: { index: false, follow: false },
};

const targetLabel: Record<ReportTargetType, string> = {
  PROPERTY: "Vivienda",
  USER: "Cuenta",
  MESSAGE: "Mensaje",
};

export default async function AdminPage() {
  await requireRole("ADMIN");

  const propertyFilter = { moderationStatus: "PENDING_REVIEW" } as const;
  const reportFilter: Prisma.ReportWhereInput = {
    status: { in: ["OPEN", "REVIEWING"] },
  };
  const [propertyCount, reportCount, properties, reports] = await Promise.all([
    prisma.property.count({ where: propertyFilter }),
    prisma.report.count({ where: reportFilter }),
    prisma.property.findMany({
      where: propertyFilter,
      orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
      take: 12,
      select: {
        id: true,
        title: true,
        neighborhood: true,
        updatedAt: true,
        owner: { select: { name: true } },
      },
    }),
    prisma.report.findMany({
      where: reportFilter,
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      take: 12,
      select: {
        id: true,
        reason: true,
        details: true,
        status: true,
        targetType: true,
        createdAt: true,
      },
    }),
  ]);

  return (
    <div className="dash-stack">
      <header className="dash-page-head">
        <div>
          <p className="section-kicker">
            <ShieldCheckIcon size={16} aria-hidden="true" /> Equipo de
            moderación
          </p>
          <h1>Administración</h1>
          <p>
            Consulta publicaciones pendientes y reportes abiertos.
          </p>
        </div>
        <Link
          href="/panel"
          data-slot="button"
          className={buttonClasses({ variant: "outline" })}
        >
          Volver a mi panel
        </Link>
      </header>

      <div className="workspace-columns">
        <section
          className="workspace-surface"
          aria-labelledby="pending-properties"
        >
          <header className="workspace-heading">
            <Building2Icon size={21} aria-hidden="true" />
            <h2 id="pending-properties">Publicaciones pendientes</h2>
            <span className="workspace-count">{propertyCount}</span>
          </header>
          {properties.length === 0 ? (
            <EmptyState title="La cola de publicaciones está al día" />
          ) : (
            <>
              {propertyCount > properties.length ? (
                <p className="workspace-caption">
                  Últimas {properties.length} actualizadas
                </p>
              ) : null}
              <ul className="workspace-list">
                {properties.map((property) => (
                  <li key={property.id} className="workspace-item">
                    <h3>{property.title}</h3>
                    <p>
                      {property.neighborhood} · {property.owner.name}
                    </p>
                    <time dateTime={property.updatedAt.toISOString()}>
                      {formatDate(property.updatedAt)}
                    </time>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="workspace-surface" aria-labelledby="open-reports">
          <header className="workspace-heading">
            <FlagIcon size={20} aria-hidden="true" />
            <h2 id="open-reports">Reportes abiertos</h2>
            <span className="workspace-count">{reportCount}</span>
          </header>
          {reports.length === 0 ? (
            <EmptyState title="No hay reportes abiertos" />
          ) : (
            <>
              {reportCount > reports.length ? (
                <p className="workspace-caption">
                  Últimos {reports.length} recibidos
                </p>
              ) : null}
              <ul className="workspace-list">
                {reports.map((report) => (
                  <li key={report.id}>
                    <details className="workspace-disclosure">
                      <summary>
                        <span className="workspace-summary-text">
                          <strong>{report.reason}</strong>
                          <span>
                            {targetLabel[report.targetType]} ·{" "}
                            {report.status === "REVIEWING"
                              ? "En revisión"
                              : "Abierto"}
                          </span>
                        </span>
                        <ChevronDownIcon size={18} aria-hidden="true" />
                      </summary>
                      <div className="workspace-details">
                        <p>{report.details || "Sin información adicional."}</p>
                        <time dateTime={report.createdAt.toISOString()}>
                          {formatDate(report.createdAt)}
                        </time>
                      </div>
                    </details>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
