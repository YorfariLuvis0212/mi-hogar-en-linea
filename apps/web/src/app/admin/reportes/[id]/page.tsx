import { notFound, redirect } from "next/navigation";

import { readQueue, reportOptions, reviewHref } from "@/modules/admin/queues";
import { requireRole } from "@/modules/identity/session";

export default async function ReportReviewRedirect({
  params,
  searchParams,
}: PageProps<"/admin/reportes/[id]">) {
  await requireRole("ADMIN");
  const [{ id }, query] = await Promise.all([params, searchParams]);
  if (id.length > 100) notFound();
  const { q, option, page } = readQueue(query, reportOptions);
  redirect(
    reviewHref(
      "/admin/reportes",
      { q, status: option.value, page },
      "reporte",
      id,
    ),
  );
}
