import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import {
  AVAILABILITY_LABELS,
  MODERATION_LABELS,
  PROPERTY_TYPE_LABELS,
} from "@mh/contracts";

import { formatCurrency, formatDateTime } from "@/lib/format";
import { verifiedPhoto } from "@/lib/verified-media";
import { requireRole } from "@/modules/identity/session";
import {
  getPublicationForReview,
  getReviewHistory,
} from "@/modules/admin/review";
import { ReviewForm } from "@/modules/admin/review-form";
import { propertyReviewChoices } from "@/modules/admin/review-options";
import { ReviewHeading, ReviewHistory } from "@/modules/admin/review-view";
import {
  publicationOptions,
  queueHref,
  readQueue,
} from "@/modules/admin/queues";
import { propertyPath } from "@/modules/properties/public-search";
import { PropertyGallery } from "@/modules/properties/property-gallery";

export const metadata: Metadata = { title: "Revisión de publicación" };

export default async function PublicationReview({
  params,
  searchParams,
}: PageProps<"/admin/publicaciones/[id]">) {
  await requireRole("ADMIN");
  const [{ id }, query] = await Promise.all([params, searchParams]);
  if (id.length > 100) notFound();
  const [property, history] = await Promise.all([
    getPublicationForReview(id),
    getReviewHistory("Property", id),
  ]);
  if (!property) notFound();
  const { q, option, page } = readQueue(query, publicationOptions);
  const back = queueHref("/admin/publicaciones", {
    q,
    status: option.value,
    page,
  });
  const photos = property.media.flatMap((item, index) => {
    const photo = verifiedPhoto(item.url);
    return photo
      ? [{ src: photo.src, alt: item.altText || `Fotografía ${index + 1}` }]
      : [];
  });
  const facts = [
    ["Tipo", PROPERTY_TYPE_LABELS[property.type]],
    ["Canon mensual", formatCurrency(property.price.toString())],
    ["Habitaciones", property.bedrooms],
    ["Baños", property.bathrooms],
    ["Parqueaderos", property.parkingSpaces],
    [
      "Superficie",
      property.areaM2 ? property.areaM2 + " m²" : "Sin especificar",
    ],
  ];

  return (
    <div className="admin-workspace">
      <ReviewHeading
        title={property.title}
        back={back}
        backLabel="Volver a publicaciones"
      >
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
      </ReviewHeading>
      <div className="admin-review-grid">
        <article className="admin-card admin-review-content">
          <header>
            <div>
              <h2>Contenido de la publicación</h2>
              <p>
                {property.owner.name} · Actualizada el{" "}
                {formatDateTime(property.updatedAt)}
              </p>
            </div>
            {property.moderationStatus === "APPROVED" &&
              property.availability === "AVAILABLE" && (
                <Link href={propertyPath(property)} className="text-link">
                  Ver en catálogo <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              )}
          </header>
          <PropertyGallery
            key={property.updatedAt.toISOString()}
            photos={photos}
          />
          <dl className="admin-review-facts">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div>
            <h3>Descripción</h3>
            <p className="admin-review-text">{property.description}</p>
          </div>
          {property.rejectionReason && (
            <div>
              <h3>Observación de moderación</h3>
              <p className="admin-review-text">{property.rejectionReason}</p>
            </div>
          )}
        </article>
        <div className="admin-review-sidebar">
          <ReviewForm
            id={id}
            version={property.updatedAt.toISOString()}
            kind="publication"
            choices={propertyReviewChoices(property.moderationStatus)}
          />
          <ReviewHistory rows={history} />
        </div>
      </div>
    </div>
  );
}
