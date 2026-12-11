import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AVAILABILITY_LABELS, MODERATION_LABELS } from "@mh/contracts";

import { QueueView } from "@/modules/admin/queue-view";
import { PublicationReview } from "@/modules/admin/publication-review";
import { ReviewDialog } from "@/modules/admin/review-dialog";
import {
  getPublicationForReview,
  getReviewHistory,
} from "@/modules/admin/review";
import {
  loadPublicationQueue,
  publicationOptions,
  queueHref,
} from "@/modules/admin/queues";
import { requireRole } from "@/modules/identity/session";
import { first } from "@/modules/properties/public-search";

export const metadata: Metadata = { title: "Publicaciones · Administración" };

export default async function Page({
  searchParams,
}: PageProps<"/admin/publicaciones">) {
  await requireRole("ADMIN");
  const params = await searchParams;
  const selectedId = first(params, "publicacion") || null;
  if (selectedId && selectedId.length > 100) notFound();

  const [queue, property, history] = await Promise.all([
    loadPublicationQueue(params),
    selectedId ? getPublicationForReview(selectedId) : Promise.resolve(null),
    selectedId ? getReviewHistory("Property", selectedId) : Promise.resolve([]),
  ]);
  if (selectedId && !property) notFound();

  return (
    <>
      <QueueView
        title="Publicaciones"
        description="Abre una publicación para revisar sus fotos, sus datos y el historial de moderación."
        options={publicationOptions}
        href="/admin/publicaciones"
        openParam="publicacion"
        searchHint="Título, barrio o anunciante"
        date="Actualización"
        empty="No hay publicaciones con este estado."
        queue={queue}
      />
      {property ? (
        <ReviewDialog
          closeHref={queueHref("/admin/publicaciones", {
            q: queue.q,
            status: queue.status,
            page: queue.page,
          })}
          kicker="Revisión de publicación"
          title={property.title}
          description="Contenido de la publicación, decisión de moderación e historial de decisiones."
          meta={
            <>
              <span
                className="admin-status"
                data-tone={
                  property.moderationStatus === "PENDING_REVIEW"
                    ? "pending"
                    : property.moderationStatus === "APPROVED"
                      ? "positive"
                      : "neutral"
                }
              >
                {MODERATION_LABELS[property.moderationStatus]}
              </span>
              <span>{AVAILABILITY_LABELS[property.availability]}</span>
              <span>
                {property.neighborhood}, {property.city}
              </span>
            </>
          }
        >
          <PublicationReview property={property} history={history} />
        </ReviewDialog>
      ) : null}
    </>
  );
}
