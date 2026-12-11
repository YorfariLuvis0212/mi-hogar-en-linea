import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { PROPERTY_TYPE_LABELS } from "@mh/contracts";

import { formatCurrency, formatDateTime } from "@/lib/format";
import { verifiedPhoto } from "@/lib/verified-media";
import { PropertyGallery } from "@/modules/properties/property-gallery";
import { propertyPath } from "@/modules/properties/public-search";
import { ReviewForm } from "./review-form";
import { propertyReviewChoices } from "./review-options";
import { ReviewHistory } from "./review-view";
import type { PublicationReviewDetail, ReviewHistoryEntry } from "./review";

export function PublicationReview({
  property,
  history,
}: {
  property: PublicationReviewDetail;
  history: ReviewHistoryEntry[];
}) {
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
          id={property.id}
          version={property.updatedAt.toISOString()}
          kind="publication"
          choices={propertyReviewChoices(property.moderationStatus)}
        />
        <ReviewHistory rows={history} />
      </div>
    </div>
  );
}
