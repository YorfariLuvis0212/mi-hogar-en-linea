import { prisma, type ContractStatus, type LeaseStatus } from "@mh/database";
import { FileTextIcon, KeyRoundIcon, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/format";
import { requireSession } from "@/modules/identity/session";

export const metadata: Metadata = {
  title: "Arrendamientos",
  robots: { index: false, follow: false },
};

const leaseStatus: Record<LeaseStatus, string> = {
  ACTIVE: "Activo",
  FINISHED: "Finalizado",
  CANCELLED: "Cancelado",
};

const contractStatus: Record<ContractStatus, string> = {
  DRAFT: "En borrador",
  GENERATED: "Generado",
  SIGNED: "Firmado",
};

const leaseVariant: Record<LeaseStatus, "default" | "secondary" | "outline"> = {
  ACTIVE: "default",
  FINISHED: "secondary",
  CANCELLED: "outline",
};

export default async function LeasesPage() {
  const { user } = await requireSession();
  const leases = await prisma.lease.findMany({
    where: { OR: [{ ownerId: user.id }, { tenantId: user.id }] },
    orderBy: [{ startDate: "desc" }, { id: "asc" }],
    select: {
      id: true,
      ownerId: true,
      status: true,
      startDate: true,
      endDate: true,
      monthlyRent: true,
      property: { select: { title: true, neighborhood: true } },
      contract: { select: { status: true } },
    },
  });

  const active = leases.filter((lease) => lease.status === "ACTIVE");
  const signed = leases.filter(
    (lease) => lease.contract?.status === "SIGNED",
  );
  const monthlyTotal = active.reduce(
    (sum, lease) => sum + Number(lease.monthlyRent),
    0,
  );

  const summary = [
    { label: "Activos", value: active.length, note: "En curso" },
    { label: "Contratos firmados", value: signed.length, note: "Documentados" },
    {
      label: "Canon mensual activo",
      value: formatCurrency(monthlyTotal),
      note: "Suma de tus arrendamientos",
    },
  ];

  return (
    <div className="dash-stack">
      <header className="dash-page-head">
        <div>
          <p className="section-kicker">Contratos</p>
          <h1>Arrendamientos</h1>
          <p>
            Consulta los arrendamientos en los que participas y el estado de sus
            contratos.
          </p>
        </div>
      </header>

      {leases.length === 0 ? (
        <EmptyState
          icon={<FileTextIcon size={20} />}
          title="Aún no tienes arrendamientos"
          description="Cuando un arrendamiento quede registrado, verás aquí el canon, las fechas y el estado del contrato. Mientras tanto, puedes explorar viviendas o gestionar tus publicaciones."
          action={
            <div className="lease-empty-actions">
              <Link
                href="/inmuebles"
                data-slot="button"
                className={buttonClasses()}
              >
                <Search size={16} aria-hidden="true" /> Explorar viviendas
              </Link>
              <Link
                href="/panel/inmuebles"
                data-slot="button"
                className={buttonClasses({ variant: "outline" })}
              >
                Mis publicaciones
              </Link>
            </div>
          }
        />
      ) : (
        <>
          <div className="dash-stat-grid lease-summary">
            {summary.map((item) => (
              <div key={item.label} className="dash-stat">
                <span className="dash-stat-top">
                  {item.label}
                  <span className="dash-stat-icon">
                    <KeyRoundIcon className="size-4" aria-hidden="true" />
                  </span>
                </span>
                <p className="dash-stat-value lease-summary-value">
                  {item.value}
                </p>
                <span className="dash-stat-note">{item.note}</span>
              </div>
            ))}
          </div>

          <section
            className="lease-panel"
            aria-labelledby="leases-heading"
          >
            <header className="lease-panel-head">
              <h2 id="leases-heading">Contratos registrados</h2>
              <span>
                {leases.length === 1 ? "1 arrendamiento" : `${leases.length} arrendamientos`}
              </span>
            </header>
            <ul className="lease-list">
              {leases.map((lease) => (
                <li key={lease.id} className="lease-card">
                  <div className="lease-card-head">
                    <div>
                      <h3>{lease.property.title}</h3>
                      <p>
                        {lease.property.neighborhood} ·{" "}
                        {lease.ownerId === user.id
                          ? "Propietario"
                          : "Arrendatario"}
                      </p>
                    </div>
                    <Badge
                      variant={leaseVariant[lease.status]}
                      className="lease-status"
                    >
                      {leaseStatus[lease.status]}
                    </Badge>
                  </div>
                  <dl className="lease-facts">
                    <div>
                      <dt>Canon mensual</dt>
                      <dd>{formatCurrency(lease.monthlyRent.toString())}</dd>
                    </div>
                    <div>
                      <dt>Inicio</dt>
                      <dd>
                        <time dateTime={lease.startDate.toISOString()}>
                          {formatDate(lease.startDate)}
                        </time>
                      </dd>
                    </div>
                    <div>
                      <dt>Finalización</dt>
                      <dd>
                        {lease.endDate ? (
                          <time dateTime={lease.endDate.toISOString()}>
                            {formatDate(lease.endDate)}
                          </time>
                        ) : (
                          "Sin fecha registrada"
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt>Contrato</dt>
                      <dd>
                        {lease.contract
                          ? contractStatus[lease.contract.status]
                          : "Sin contrato registrado"}
                      </dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
