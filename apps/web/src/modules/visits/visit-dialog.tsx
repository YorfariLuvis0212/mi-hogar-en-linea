"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, CalendarClock } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDateTime } from "@/lib/format";
import {
  VISIT_STATUS_LABELS,
  type VisitItem,
} from "@/modules/visits/labels";
import { VisitActions, type VisitDecision } from "@/modules/visits/visit-actions";

const statusVariants: Record<string, "default" | "secondary" | "outline"> = {
  REQUESTED: "secondary",
  ACCEPTED: "default",
  COMPLETED: "secondary",
  REJECTED: "outline",
  CANCELLED: "outline",
};

function visitDecisions({ status, direction }: VisitItem): VisitDecision[] {
  if (direction === "received") {
    if (status === "REQUESTED") return ["ACCEPTED", "REJECTED"];
    if (status === "ACCEPTED") return ["COMPLETED"];
  } else if (status === "REQUESTED" || status === "ACCEPTED") {
    return ["CANCELLED"];
  }
  return [];
}

export function VisitDialog({ visit }: { visit: VisitItem }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function close() {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("visita");
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  const decisions = visitDecisions(visit);

  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next) close();
      }}
    >
      <DialogContent className="panel-dialog visit-dialog">
        <div className="panel-dialog-body">
          <header className="panel-dialog-head">
            <p className="panel-dialog-kicker">
              {visit.direction === "received"
                ? "Solicitud recibida"
                : "Tu solicitud de visita"}
            </p>
            <DialogTitle className="panel-dialog-title">
              {visit.propertyTitle}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Detalle de la visita, notas y acciones disponibles.
            </DialogDescription>
            <div className="visit-dialog-meta">
              <Badge
                className="visit-status"
                variant={statusVariants[visit.status] ?? "outline"}
              >
                {VISIT_STATUS_LABELS[visit.status] ?? visit.status}
              </Badge>
              <span className="visit-schedule">
                <CalendarClock size={16} aria-hidden="true" />
                {visit.scheduledAt ? (
                  <time dateTime={visit.scheduledAt}>
                    {formatDateTime(visit.scheduledAt)}
                  </time>
                ) : (
                  <span>Fecha por acordar</span>
                )}
              </span>
            </div>
          </header>

          <div className="visit-dialog-body">
            <dl className="visit-dialog-facts">
              <div>
                <dt>
                  {visit.direction === "received"
                    ? "Solicitada por"
                    : "Anfitrión"}
                </dt>
                <dd>{visit.counterpartName}</dd>
              </div>
              <div>
                <dt>Fecha de la solicitud</dt>
                <dd>
                  <time dateTime={visit.createdAt}>
                    {formatDateTime(visit.createdAt)}
                  </time>
                </dd>
              </div>
            </dl>

            <section className="visit-dialog-notes" aria-labelledby="visit-notes">
              <h3 id="visit-notes">Notas de la visita</h3>
              <p>
                {visit.notes ||
                  "La solicitud se recibió sin notas adicionales."}
              </p>
            </section>

            <Link
              className="text-link visit-dialog-property"
              href={`/propiedades/${visit.propertyId}`}
            >
              Ver la vivienda <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <footer className="visit-dialog-actions">
            {decisions.length > 0 ? (
              <>
                <p>
                  {visit.direction === "received"
                    ? "Responde a la solicitud cuando hayas acordado la visita."
                    : "Puedes cancelar la solicitud mientras siga abierta."}
                </p>
                <VisitActions visitId={visit.id} decisions={decisions} />
              </>
            ) : (
              <p>
                {visit.status === "ACCEPTED"
                  ? "La visita está confirmada. Acuerda la dirección exacta por mensaje privado."
                  : "Esta visita ya no tiene acciones pendientes."}
              </p>
            )}
          </footer>
        </div>
      </DialogContent>
    </Dialog>
  );
}
