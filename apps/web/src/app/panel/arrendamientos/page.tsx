import { prisma, type ContractStatus, type LeaseStatus } from "@mh/database";
import { FileTextIcon, KeyRoundIcon } from "lucide-react";
import type { Metadata } from "next";

import { EmptyState } from "@/components/empty-state";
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
      <section className="workspace-surface" aria-labelledby="leases-heading">
        <header className="workspace-heading">
          <KeyRoundIcon size={21} aria-hidden="true" />
          <h2 id="leases-heading">Contratos registrados</h2>
        </header>
      {leases.length === 0 ? (
        <EmptyState
          icon={<FileTextIcon size={20} />}
          title="Aún no tienes arrendamientos"
          description="Aquí podrás consultar los arrendamientos que tengas registrados y el estado de sus contratos."
        />
      ) : (
        <ul className="workspace-list">
          {leases.map((lease) => (
            <li key={lease.id} className="workspace-item">
              <div className="workspace-item-title">
                <h3>{lease.property.title}</h3>
                <span
                  className="workspace-status"
                  data-active={lease.status === "ACTIVE"}
                >
                  {leaseStatus[lease.status]}
                </span>
              </div>
              <p>
                {lease.property.neighborhood} ·{" "}
                {lease.ownerId === user.id ? "Propietario" : "Arrendatario"}
              </p>
              <dl className="workspace-facts">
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
      )}
      </section>
    </div>
  );
}
