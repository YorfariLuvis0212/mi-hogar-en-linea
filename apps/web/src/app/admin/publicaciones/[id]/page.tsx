import { notFound, redirect } from "next/navigation";

import {
  publicationOptions,
  readQueue,
  reviewHref,
} from "@/modules/admin/queues";
import { requireRole } from "@/modules/identity/session";

export default async function PublicationReviewRedirect({
  params,
  searchParams,
}: PageProps<"/admin/publicaciones/[id]">) {
  await requireRole("ADMIN");
  const [{ id }, query] = await Promise.all([params, searchParams]);
  if (id.length > 100) notFound();
  const { q, option, page } = readQueue(query, publicationOptions);
  redirect(
    reviewHref(
      "/admin/publicaciones",
      { q, status: option.value, page },
      "publicacion",
      id,
    ),
  );
}
