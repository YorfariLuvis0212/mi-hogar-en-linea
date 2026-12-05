import { cache } from "react";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { PROPERTY_TYPE_LABELS } from "@mh/contracts";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  CarFront,
  Flag,
  MapPin,
  Ruler,
  ShieldCheck,
} from "lucide-react";
import {
  getPropertyDetail,
  incrementPropertyViews,
} from "@/modules/properties/service";
import { propertyPath } from "@/modules/properties/public-search";
import { PropertyGallery } from "@/modules/properties/property-gallery";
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
  const photos = p.images.flatMap(({ url, altText }, index) => {
    const photo = verifiedPhoto(url);
    return photo
      ? [{ src: photo.src, alt: altText || `Foto ${index + 1} de ${p.title}` }]
      : [];
  });
  const saved = user ? await isFavorite(user.id, p.id) : false;
  const facts = [
    { label: "Habitaciones", value: p.bedrooms, icon: BedDouble },
    { label: "Baños", value: p.bathrooms, icon: Bath },
    {
      label: "Superficie",
      value: p.areaM2 ? p.areaM2 + " m²" : "Sin especificar",
      icon: Ruler,
    },
    { label: "Parqueaderos", value: p.parkingSpaces, icon: CarFront },
  ];
  return (
    <article className="public-wrap detail-page">
      <Link className="text-link detail-back" href="/inmuebles">
        <ArrowLeft size={15} aria-hidden="true" /> Volver al catálogo
      </Link>
      <div className="detail-layout">
        <header className="detail-heading">
          <h1>{p.title}</h1>
          <p className="detail-meta">
            <span>
              <MapPin size={15} aria-hidden="true" /> {p.neighborhood}, {p.city}
            </span>
            <span className="detail-type">{PROPERTY_TYPE_LABELS[p.type]}</span>
          </p>
        </header>
        <PropertyGallery key={p.id} photos={photos} />
        <aside className="detail-offer" aria-label="Precio y contacto">
          <div className="detail-contact">
            <div className="detail-price-label">
              <span>Canon mensual</span>
              <span className="availability">Disponible</span>
            </div>
            <strong className="rent">{formatCurrency(p.price)}</strong>
            <div className="owner">
              <AppAvatar
                seed={p.owner.id}
                photo={verifiedPhoto(p.owner.image)?.src}
                label={"Avatar de " + p.owner.name}
                size={34}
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
            {user?.id === p.owner.id ? (
              <Link
                className="action detail-primary"
                href={"/panel/inmuebles/" + p.id + "/editar"}
              >
                Editar publicación
              </Link>
            ) : user ? (
              <PropertyContactPanel propertyId={p.id} />
            ) : (
              <div className="detail-guest">
                <Link className="action detail-primary" href={login}>
                  Ingresar para contactar
                </Link>
                <p>
                  Desde tu cuenta puedes enviar un mensaje o solicitar una
                  visita.
                </p>
              </div>
            )}
          </div>
        </aside>
        <div className="detail-content">
          <section className="detail-section" aria-labelledby="features-title">
            <h2 id="features-title">Características</h2>
            <dl className="facts">
              {facts.map(({ label, value, icon: Icon }) => (
                <div key={label}>
                  <dt>
                    <Icon size={17} aria-hidden="true" /> {label}
                  </dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section
            className="detail-section detail-about"
            aria-labelledby="description-title"
          >
            <h2 id="description-title">Descripción</h2>
            <p className="whitespace-pre-line">{p.description}</p>
            <div className="detail-terms">
              <h3>Servicios y condiciones</h3>
              <p>
                Pregunta al anunciante qué servicios incluye el canon y cuáles
                son los requisitos de arriendo.
              </p>
            </div>
          </section>
          <section
            className="detail-safety"
            aria-labelledby="before-visit-title"
          >
            <ShieldCheck size={20} aria-hidden="true" />
            <div>
              <h2 id="before-visit-title">Antes de visitar</h2>
              <p>
                Acuerda la dirección por mensaje privado y visita la vivienda
                antes de hacer pagos.
              </p>
            </div>
            <Link
              className="text-link"
              href={
                "/contacto?motivo=reporte&inmueble=" + encodeURIComponent(p.id)
              }
            >
              <Flag size={15} aria-hidden="true" /> Reportar publicación
            </Link>
          </section>
        </div>
      </div>
    </article>
  );
}
