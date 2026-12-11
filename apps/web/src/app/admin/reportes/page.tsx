import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { QueueView } from "@/modules/admin/queue-view";
import { ReportReview } from "@/modules/admin/report-review";
import { ReviewDialog } from "@/modules/admin/review-dialog";
import { getReportForReview, getReviewHistory } from "@/modules/admin/review";
import {
  reportLabels,
  reportTargetLabels,
} from "@/modules/admin/review-options";
import {
  loadReportQueue,
  queueHref,
  reportOptions,
} from "@/modules/admin/queues";
import { requireRole } from "@/modules/identity/session";
import { first } from "@/modules/properties/public-search";

export const metadata: Metadata = { title: "Reportes · Administración" };

export default async function Page({
  searchParams,
}: PageProps<"/admin/reportes">) {
  await requireRole("ADMIN");
  const params = await searchParams;
  const selectedId = first(params, "reporte") || null;
  if (selectedId && selectedId.length > 100) notFound();

  const [queue, item, history] = await Promise.all([
    loadReportQueue(params),
    selectedId ? getReportForReview(selectedId) : Promise.resolve(null),
    selectedId ? getReviewHistory("Report", selectedId) : Promise.resolve([]),
  ]);
  if (selectedId && !item) notFound();

  return (
    <>
      <QueueView
        title="Reportes"
        description="Consulta el contexto de cada reporte y registra cómo se atendió."
        options={reportOptions}
        href="/admin/reportes"
        openParam="reporte"
        searchHint="Motivo o descripción del reporte"
        date="Recibido"
        empty="No hay reportes con este estado."
        queue={queue}
      />
      {item ? (
        <ReviewDialog
          closeHref={queueHref("/admin/reportes", {
            q: queue.q,
            status: queue.status,
            page: queue.page,
          })}
          kicker="Revisión de reporte"
          title={item.property?.title ?? item.report.reason}
          description="Detalle del reporte, decisión de revisión e historial de decisiones."
          meta={
            <>
              <span
                className="admin-status"
                data-tone={
                  item.report.status === "RESOLVED"
                    ? "positive"
                    : item.report.status === "DISMISSED"
                      ? "neutral"
                      : "pending"
                }
              >
                {reportLabels[item.report.status]}
              </span>
              <span>{reportTargetLabels[item.report.targetType]}</span>
            </>
          }
        >
          <ReportReview
            report={item.report}
            property={item.property}
            targetUser={item.targetUser}
            history={history}
          />
        </ReviewDialog>
      ) : null}
    </>
  );
}
