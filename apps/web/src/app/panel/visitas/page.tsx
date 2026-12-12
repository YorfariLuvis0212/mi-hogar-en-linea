import { Suspense } from "react";
import { ArrowRight, CalendarClock, ChevronDown, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format";
import { requireSession } from "@/modules/identity/session";
import { first } from "@/modules/properties/public-search";
import {
  VISIT_STATUS_LABELS,
  type VisitItem,
} from "@/modules/visits/labels";
import { listVisitsForUser } from "@/modules/visits/service";
import { VisitDialog } from "@/modules/visits/visit-dialog";

export const metadata: Metadata = { title: "Visitas" };

const statusVariants: Record<string, "default" | "secondary" | "outline"> = {
  REQUESTED: "secondary",
  ACCEPTED: "default",
  COMPLETED: "secondary",
  REJECTED: "outline",
  CANCELLED: "outline",
};

function VisitList({ visits }: { visits: VisitItem[] }) {
  return (
    <ul className="visit-list">
      {visits.map((visit) => (
        <li key={visit.id} className="visit-item">
          <Link
            className="visit-item-link"
            href={`/panel/visitas?visita=${encodeURIComponent(visit.id)}`}
          >
            <div className="visit-description">
              <h3>{visit.propertyTitle}</h3>
              <p>
                {visit.direction === "received"
                  ? "Solicitada por"
                  : "Anfitrión"}{" "}
                {visit.counterpartName}
              </p>
            </div>
            <div className="visit-schedule">
              <CalendarClock size={16} aria-hidden="true" />
              {visit.scheduledAt ? (
                <time dateTime={visit.scheduledAt}>
                  {formatDateTime(visit.scheduledAt)}
                </time>
              ) : (
                <span>Fecha por acordar</span>
              )}
            </div>
            <Badge
              className="visit-status"
              variant={statusVariants[visit.status] ?? "outline"}
            >
              {VISIT_STATUS_LABELS[visit.status] ?? visit.status}
            </Badge>
            <ArrowRight
              className="visit-open"
              size={16}
              aria-hidden="true"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function VisitsPage({
  searchParams,
}: PageProps<"/panel/visitas">) {
  const session = await requireSession();
  const params = await searchParams;
  const selectedId = first(params, "visita");
  if (selectedId && selectedId.length > 100) notFound();

  const visits = await listVisitsForUser(session.user.id);
  const selectedVisit = selectedId
    ? visits.find((visit) => visit.id === selectedId)
    : null;
  if (selectedId && !selectedVisit) notFound();

  const received = visits.filter(
    (visit) => visit.status === "REQUESTED" && visit.direction === "received",
  );
  const sent = visits.filter(
    (visit) => visit.status === "REQUESTED" && visit.direction === "requested",
  );
  const confirmed = visits
    .filter((visit) => visit.status === "ACCEPTED")
    .sort((a, b) =>
      (a.scheduledAt ?? "\uffff").localeCompare(b.scheduledAt ?? "\uffff"),
    );
  const history = visits.filter(
    (visit) => visit.status !== "REQUESTED" && visit.status !== "ACCEPTED",
  );
  const sections = [
    { id: "por-responder", title: "Por responder", visits: received },
    { id: "confirmadas", title: "Confirmadas", visits: confirmed },
    { id: "en-espera", title: "En espera de respuesta", visits: sent },
  ].filter((section) => section.visits.length > 0);

  return (
    <div className="dash-stack">
      <header className="dash-page-head">
        <div>
          <h1>Visitas</h1>
          <p>
            Organiza tus visitas y acuerda la dirección exacta por mensaje
            privado.
          </p>
        </div>
      </header>

      {visits.length === 0 ? (
        <EmptyState
          icon={<CalendarClock size={20} />}
          title="Aún no tienes visitas"
          description="Puedes solicitar una visita desde la ficha de la vivienda."
          action={
            <Link
              href="/inmuebles"
              data-slot="button"
              className={buttonClasses()}
            >
              <Search size={16} aria-hidden="true" /> Explorar viviendas
            </Link>
          }
        />
      ) : (
        <div className="visits-agenda">
          {sections.map((section) => (
            <section
              key={section.id}
              className="visit-group"
              aria-labelledby={section.id}
            >
              <header>
                <h2 id={section.id}>{section.title}</h2>
                <span>{section.visits.length}</span>
              </header>
              <VisitList visits={section.visits} />
            </section>
          ))}
          {history.length > 0 && (
            <details
              className="visit-group visit-history"
              open={sections.length === 0}
            >
              <summary>
                <span>Historial</span>
                <span className="visit-history-count">{history.length}</span>
                <ChevronDown size={17} aria-hidden="true" />
              </summary>
              <VisitList visits={history} />
            </details>
          )}
        </div>
      )}

      {selectedVisit ? (
        <Suspense fallback={null}>
          <VisitDialog visit={selectedVisit} />
        </Suspense>
      ) : null}
    </div>
  );
}
