import { cache } from "react";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { PROPERTY_TYPE_LABELS } from "@mh/contracts";
import { ArrowLeft, MapPin } from "lucide-react";
import {
  getPropertyDetail,
  incrementPropertyViews,
} from "@/modules/properties/service";
import { propertyPath } from "@/modules/properties/public-search";
import { PropertyPhoto } from "@/modules/properties/verified-photo";
import { verifiedPhoto } from "@/lib/verified-media";
import { PropertyContactPanel } from "@/modules/properties/property-contact-panel";
import { FavoriteButton } from "@/modules/properties/favorite-button";
import { isFavorite } from "@/modules/favorites/service";
import { getSession } from "@/modules/identity/session";
import { AppAvatar } from "@/components/ui/app-avatar";
import { Share } from "@/components/feedback/share";
import { formatCurrency } from "@/lib/format";
import { publicMetadata } from "@/lib/public-metadata";
const lookup = cache(async (slug: string) =>
  getPropertyDetail(slug.split("--").at(-1) ?? ""),
);
export async function generateMetadata({
  params,
}: PageProps<"/inmuebles/[slug]">) {
  const p = await lookup((await params).slug);
  if (!p) return { title: "Vivienda no disponible", robots: { index: false } };
  return publicMetadata(
    propertyPath(p),
    p.title,
    PROPERTY_TYPE_LABELS[p.type] +
      " en arriendo en " +
      p.neighborhood +
      ", " +
      p.city,
  );
}
export default async function Detail({
  params,
}: PageProps<"/inmuebles/[slug]">) {
  const { slug } = await params;
  const p = await lookup(slug);
  if (!p) notFound();
  const path = propertyPath(p);
  if (path !== "/inmuebles/" + slug) permanentRedirect(path);
  const session = await getSession();
  const user = session?.user.status === "ACTIVE" ? session.user : null;
  if (
    user?.id !== p.owner.id &&
    user?.role !== "ADMIN" &&
    user?.role !== "SUPER_ADMIN"
  )
    await incrementPropertyViews(p.id);
  const login = "/ingresar?redirect=" + encodeURIComponent(path);
  const photos = p.images.filter((i) => verifiedPhoto(i.url));
  const saved = user ? await isFavorite(user.id, p.id) : false;
  return (
    <article className="public-wrap public-page">
      <Link className="back-link" href="/inmuebles">
        <ArrowLeft size={17} />
        Volver al catálogo
      </Link>
      <p className="kicker">{PROPERTY_TYPE_LABELS[p.type]} · Disponible</p>
      <h1>{p.title}</h1>
      <p className="location">
        <MapPin size={17} />
        {p.neighborhood}, {p.city}
      </p>
      <div className="detail-layout">
        <div>
          <div className="gallery">
            {photos.length ? (
              photos.map((i) => (
                <PropertyPhoto
                  large
                  url={i.url}
                  alt={i.altText ?? p.title}
                  key={i.url}
                />
              ))
            ) : (
              <PropertyPhoto large url={null} alt={p.title} />
            )}
          </div>
          <h2>Características</h2>
          <dl className="facts">
            {[
              ["Habitaciones", p.bedrooms],
              ["Baños", p.bathrooms],
              ["Superficie", p.areaM2 ? p.areaM2 + " m²" : "Sin especificar"],
              ["Parqueaderos", p.parkingSpaces],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <h2>Descripción</h2>
          <p className="whitespace-pre-line">{p.description}</p>
          <h2>Servicios y condiciones</h2>
          <p>
            Consulta con el anunciante qué servicios incluye el canon y qué
            requisitos tiene el arriendo.
          </p>
          <h2>Antes de visitar</h2>
          <p>
            Acuerda la dirección por mensaje privado. Visita la vivienda antes
            de realizar pagos.
          </p>
          <Link
            className="text-link"
            href={
              "/contacto?motivo=reporte&inmueble=" + encodeURIComponent(p.id)
            }
          >
            Reportar esta publicación
          </Link>
        </div>
        <aside>
          <div className="detail-contact">
            <p>Canon mensual</p>
            <strong className="rent">{formatCurrency(p.price)}</strong>
            <div className="owner">
              <AppAvatar
                seed={p.owner.id}
                photo={verifiedPhoto(p.owner.image)?.src}
                label={"Avatar de " + p.owner.name}
              />
              <div>
                <small>Anunciante</small>
                <strong>{p.owner.name}</strong>
              </div>
            </div>
            <div className="button-row">
              {user ? (
                <FavoriteButton
                  variant="full"
                  initialFavorite={saved}
                  propertyId={p.id}
                />
              ) : (
                <Link className="secondary-action" href={login}>
                  Guardar
                </Link>
              )}
              <Share />
            </div>
          </div>
          {user?.id === p.owner.id ? (
            <Link
              className="action"
              href={"/panel/inmuebles/" + p.id + "/editar"}
            >
              Editar publicación
            </Link>
          ) : user ? (
            <PropertyContactPanel propertyId={p.id} />
          ) : (
            <div className="detail-contact">
              <h2>Contactar al anunciante</h2>
              <p>Ingresa para enviar un mensaje o solicitar una visita.</p>
              <Link className="action" href={login}>
                Ingresar para contactar
              </Link>
            </div>
          )}
        </aside>
      </div>
    </article>
  );
}
