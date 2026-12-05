import Link from "next/link";
import { Bath, BedDouble, Ruler, Heart, House } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { propertyPath } from "./public-search";
import type { PropertyListItem } from "./service";
import { PropertyPhoto } from "./verified-photo";
import { FavoriteButton } from "./favorite-button";
import {
  getSavedPropertyIds,
  type FavoriteItem,
} from "@/modules/favorites/service";

type CardsProps =
  | {
      items: PropertyListItem[];
      userId?: string;
      saved?: false;
      eagerFirst?: boolean;
    }
  | { items: FavoriteItem[]; userId: string; saved: true; eagerFirst?: boolean };

function availabilityLabel(property: PropertyListItem | FavoriteItem) {
  if (!("moderationStatus" in property)) return "Disponible";
  if (property.moderationStatus !== "APPROVED") return "No disponible";
  return { AVAILABLE: "Disponible", RENTED: "Arrendada", PAUSED: "Pausada" }[
    property.availability
  ];
}

export async function PublicCards({ items, userId, saved, eagerFirst }: CardsProps) {
  const ids = saved
    ? null
    : await getSavedPropertyIds(
        userId,
        items.map((item) => item.id),
      );
  return (
    <ul className={saved ? "inventory saved-inventory" : "inventory"}>
      {items.map((p, index) => {
        const path = propertyPath(p);
        const status = availabilityLabel(p);
        const available = status === "Disponible";
        return (
          <li
            key={p.id}
            className="listing"
            data-unavailable={!available || undefined}
          >
            <div className="listing-media">
              {available ? (
                <PropertyPhoto
                  url={p.coverUrl}
                  alt={p.title}
                  priority={eagerFirst && index === 0}
                />
              ) : (
                <div
                  className="property-photo saved-unavailable"
                  aria-hidden="true"
                >
                  <House size={25} />
                </div>
              )}
              <div className="save">
                {userId ? (
                  <FavoriteButton
                    propertyId={p.id}
                    initialFavorite={saved || ids?.has(p.id)}
                    propertyTitle={p.title}
                  />
                ) : (
                  <Link
                    href={"/ingresar?redirect=" + encodeURIComponent(path)}
                    aria-label={"Guardar " + p.title}
                  >
                    <Heart size={18} />
                  </Link>
                )}
              </div>
            </div>
            <div className="listing-body">
              <span className="small-location">
                {p.neighborhood} · {p.city}
              </span>
              <h3>
                {available ? <Link href={path}>{p.title}</Link> : p.title}
              </h3>
              {available && (
                <>
                  <strong>
                    {formatCurrency(p.price)} <small>/ mes</small>
                  </strong>
                  <p className="specs">
                    {p.bedrooms > 0 && (
                      <span>
                        <BedDouble />
                        {p.bedrooms} hab.
                      </span>
                    )}
                    <span>
                      <Bath />
                      {p.bathrooms} {p.bathrooms === 1 ? "baño" : "baños"}
                    </span>
                    {p.areaM2 != null && p.areaM2 > 0 && (
                      <span>
                        <Ruler />
                        {p.areaM2} m²
                      </span>
                    )}
                  </p>
                </>
              )}
              <span className="availability">{status}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
