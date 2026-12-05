import type { Metadata } from "next";

import { QueueView } from "@/modules/admin/queue-view";
import { loadReportQueue, reportOptions } from "@/modules/admin/queues";
import { requireRole } from "@/modules/identity/session";

export const metadata: Metadata = { title: "Reportes · Administración" };

export default async function Page({
  searchParams,
}: PageProps<"/admin/reportes">) {
  await requireRole("ADMIN");
  const queue = await loadReportQueue(await searchParams);
  return (
    <QueueView
      title="Reportes"
      description="Consulta el contexto de cada reporte y registra cómo se atendió."
      options={reportOptions}
      href="/admin/reportes"
      searchHint="Motivo o descripción del reporte"
      date="Recibido"
      empty="No hay reportes con este estado."
      queue={queue}
    />
  );
}
