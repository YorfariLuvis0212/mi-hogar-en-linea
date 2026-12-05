import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";

import { formatDateTime } from "@/lib/format";
import { requireRole } from "@/modules/identity/session";
import { getReportForReview, getReviewHistory } from "@/modules/admin/review";
import { ReviewForm } from "@/modules/admin/review-form";
import {
  reportLabels,
  reportReviewChoices,
  reportTargetLabels,
} from "@/modules/admin/review-options";
import { ReviewHeading, ReviewHistory } from "@/modules/admin/review-view";
import { queueHref, readQueue, reportOptions } from "@/modules/admin/queues";

export const metadata: Metadata = { title: "Revisión de reporte" };

export default async function ReportReview({
  params,
  searchParams,
}: PageProps<"/admin/reportes/[id]">) {
  await requireRole("ADMIN");
  const [{ id }, query] = await Promise.all([params, searchParams]);
  if (id.length > 100) notFound();
  const [item, history] = await Promise.all([
    getReportForReview(id),
    getReviewHistory("Report", id),
  ]);
  if (!item) notFound();
  const { report, property } = item;
  const { q, option, page } = readQueue(query, reportOptions);
  const back = queueHref("/admin/reportes", { q, status: option.value, page });

  return (
    <div className="admin-workspace">
      <ReviewHeading
        title={property?.title ?? report.reason}
        back={back}
        backLabel="Volver a reportes"
      >
        <span
          className="admin-status"
          data-tone={
            report.status === "RESOLVED"
              ? "positive"
              : report.status === "DISMISSED"
                ? "neutral"
                : "pending"
          }
        >
          {reportLabels[report.status]}
        </span>
        <span>{reportTargetLabels[report.targetType]}</span>
      </ReviewHeading>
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
                  href={`/admin/publicaciones/${encodeURIComponent(property.id)}`}
                >
                  {property.title} <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <p>{property.neighborhood}</p>
              </>
            ) : (
              <p>
                {report.targetType === "PROPERTY"
                  ? "La vivienda ya no está disponible."
                  : `${reportTargetLabels[report.targetType]} · Referencia ${report.targetId}`}
              </p>
            )}
          </div>
        </article>
        <div className="admin-review-sidebar">
          <ReviewForm
            id={id}
            version={report.updatedAt.toISOString()}
            kind="report"
            choices={reportReviewChoices(report.status)}
          />
          <ReviewHistory rows={history} />
        </div>
      </div>
    </div>
  );
}
