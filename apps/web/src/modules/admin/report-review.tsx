import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { formatDateTime } from "@/lib/format";
import { reviewHref } from "./queues";
import { reportReviewChoices } from "./review-options";
import { ReviewForm } from "./review-form";
import { ReviewHistory } from "./review-view";
import type { ReportReviewDetail, ReviewHistoryEntry } from "./review";

export function ReportReview({
  report,
  property,
  targetUser,
  history,
}: {
  report: ReportReviewDetail["report"];
  property: ReportReviewDetail["property"];
  targetUser: ReportReviewDetail["targetUser"];
  history: ReviewHistoryEntry[];
}) {
  return (
    <div className="admin-review-grid">
      <article className="admin-card admin-review-content">
        <header>
          <div>
            <h2>Detalle del reporte</h2>
            <p>
              Recibido el {formatDateTime(report.createdAt)} ·{" "}
              {report.reporter.name}
            </p>
          </div>
        </header>
        <div>
          <h3>Motivo</h3>
          <p className="admin-review-text">{report.reason}</p>
        </div>
        <div>
          <h3>Descripción</h3>
          <p className="admin-review-text">
            {report.details ||
              "El reporte se recibió sin información adicional."}
          </p>
        </div>
        <div className="admin-review-target">
          <h3>Elemento reportado</h3>
          {property ? (
            <>
              <Link
                className="text-link"
                href={reviewHref(
                  "/admin/publicaciones",
                  {},
                  "publicacion",
                  property.id,
                )}
              >
                {property.title} <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <p>{property.neighborhood}</p>
            </>
          ) : targetUser ? (
            <>
              <Link
                className="text-link"
                href={`/admin/usuarios?usuario=${encodeURIComponent(targetUser.id)}`}
              >
                {targetUser.name} <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <p>{targetUser.email}</p>
            </>
          ) : (
            <p>
              {report.targetType === "PROPERTY"
                ? "La vivienda ya no está disponible."
                : report.targetType === "USER"
                  ? "La cuenta ya no está disponible."
                  : "El mensaje reportado ya no está disponible."}
            </p>
          )}
        </div>
      </article>
      <div className="admin-review-sidebar">
        <ReviewForm
          id={report.id}
          version={report.updatedAt.toISOString()}
          kind="report"
          choices={reportReviewChoices(report.status)}
        />
        <ReviewHistory rows={history} />
      </div>
    </div>
  );
}
