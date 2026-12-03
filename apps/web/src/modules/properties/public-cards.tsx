import Link from "next/link";
import { Bath, BedDouble, Ruler, Heart } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { propertyPath } from "./public-search";
import type { PropertyListItem } from "./service";
import { PropertyPhoto } from "./verified-photo";
import { FavoriteButton } from "./favorite-button";
import { getSavedPropertyIds } from "@/modules/favorites/service";
export async function PublicCards({
  items,
  userId,
}: {
  items: PropertyListItem[];
  userId?: string;
}) {
  const ids = await getSavedPropertyIds(
    userId,
    items.map((item) => item.id),
  );
  return (
    <ul className="inventory">
      {items.map((p) => {
        const path = propertyPath(p);
        return (
          <li key={p.id} className="listing">
            <div className="listing-media">
              <PropertyPhoto url={p.coverUrl} alt={p.title} />
              <div className="save">
                {userId ? (
                  <FavoriteButton
                    propertyId={p.id}
                    initialFavorite={ids.has(p.id)}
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
                <Link href={path}>{p.title}</Link>
              </h3>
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
              <span className="availability">Disponible</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
