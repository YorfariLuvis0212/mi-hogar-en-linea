import Link from "next/link";
import {
  BathIcon,
  BedDoubleIcon,
  MapPinIcon,
  RulerIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/format";
import { PROPERTY_TYPE_LABELS } from "@mh/contracts";
import { propertyPath } from "@/modules/properties/public-search";
import type { PropertyListItem } from "@/modules/properties/service";
import { PropertyPhoto } from "@/modules/properties/verified-photo";

export function PropertyCard({ property }: { property: PropertyListItem }) {
  return (
    <article className="group bg-card text-card-foreground ring-foreground/10 overflow-hidden rounded-xl ring-1 transition-shadow hover:shadow-md">
      <Link href={propertyPath(property)} className="block">
        <div className="relative">
          <PropertyPhoto url={property.coverUrl} alt={property.title} />
          <Badge variant="secondary" className="absolute top-2 left-2">
            {PROPERTY_TYPE_LABELS[property.type]}
          </Badge>
        </div>

        <div className="space-y-2 p-4">
          <p className="text-lg font-semibold">
            {formatCurrency(property.price)}
            <span className="text-muted-foreground text-xs font-normal">
              {" "}
              /mes
            </span>
          </p>
          <h3 className="line-clamp-2 text-sm font-medium">{property.title}</h3>
          <p className="text-muted-foreground flex items-center gap-1 text-xs">
            <MapPinIcon className="size-3.5" />
            {property.neighborhood}, {property.city}
          </p>
          <div className="text-muted-foreground flex flex-wrap gap-3 text-xs">
            <span className="inline-flex items-center gap-1">
              <BedDoubleIcon className="size-3.5" />
              {property.bedrooms} hab.
            </span>
            <span className="inline-flex items-center gap-1">
              <BathIcon className="size-3.5" />
              {property.bathrooms} {property.bathrooms === 1 ? "baño" : "baños"}
            </span>
            {property.areaM2 ? (
              <span className="inline-flex items-center gap-1">
                <RulerIcon className="size-3.5" />
                {property.areaM2} m²
              </span>
            ) : null}
          </div>
        </div>
      </Link>
    </article>
  );
}
