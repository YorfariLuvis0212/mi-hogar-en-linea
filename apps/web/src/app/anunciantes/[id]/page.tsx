import { cache } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  MapPin,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { AppAvatar } from "@/components/ui/app-avatar";
import { Pagination } from "@/components/pagination";
import { publicMetadata } from "@/lib/public-metadata";
import { verifiedPhoto } from "@/lib/verified-media";
import { getSession } from "@/modules/identity/session";
import { PublicCards } from "@/modules/properties/public-cards";
import { getAdvertiserProfile } from "@/modules/properties/service";

const memberSince = new Intl.DateTimeFormat("es-CO", {
  month: "long",
  year: "numeric",
  timeZone: "America/Bogota",
});

// Solo páginas positivas sin ceros a la izquierda; seis cifras evitan saltos
// desbordantes antes de saber el total de publicaciones.
const PAGE_PARAM = /^[1-9]\d{0,5}$/;

const lookup = cache(getAdvertiserProfile);

function profilePath(id: string, page = 1) {
  return "/anunciantes/" + id + (page > 1 ? "?pagina=" + page : "");
}

function readPage(value: string | string[] | undefined) {
  if (value === undefined) return 1;
  if (typeof value !== "string" || !PAGE_PARAM.test(value)) return null;
  return Number(value);
}

export async function generateMetadata({
  params,
  searchParams,
}: PageProps<"/anunciantes/[id]">) {
  const { id } = await params;
  const query = await searchParams;
  const page = readPage(query.pagina) ?? 1;
  const profile = await lookup(id, page);
  if (!profile)
    return { title: "Anunciante no disponible", robots: { index: false } };
  const { advertiser, total } = profile;
  const city = advertiser.city ?? "Quibdó";
  const count = `${total} ${total === 1 ? "vivienda publicada" : "viviendas publicadas"} en arriendo`;
  return publicMetadata(
    profilePath(id, page),
    page > 1 ? `${advertiser.name} — página ${page}` : advertiser.name,
    `${advertiser.accountType === "AGENCY" ? "Inmobiliaria" : "Propietario"} con ${count} en ${city}.`,
  );
}

export default async function AdvertiserPage({
  params,
  searchParams,
}: PageProps<"/anunciantes/[id]">) {
  const { id } = await params;
  const query = await searchParams;
  const page = readPage(query.pagina);
  // `?pagina=` vacío, repetido, inválido o la página 1 sin necesidad se
  // resuelven en la URL corta para no duplicar el perfil.
  if (page === null || (page === 1 && query.pagina !== undefined))
    redirect(profilePath(id));

  const [profile, session] = await Promise.all([
    lookup(id, page),
    getSession(),
  ]);
  if (!profile) notFound();
  if (page > profile.pageCount) redirect(profilePath(id, profile.pageCount));

  const { advertiser, listings, total, page: currentPage, pageCount } = profile;
  const agency = advertiser.accountType === "AGENCY";
  const place = [advertiser.neighborhood, advertiser.city ?? "Quibdó"]
    .filter(Boolean)
    .join(", ");
  const listingCount = `${total} ${total === 1 ? "vivienda en arriendo" : "viviendas en arriendo"}`;

  return (
    <div className="public-wrap advertiser-page">
      <Link className="text-link detail-back" href="/inmuebles">
        <ArrowLeft size={15} aria-hidden="true" /> Volver al catálogo
      </Link>

      <header className="advertiser-profile">
        <div className="advertiser-head">
          <AppAvatar
            seed={advertiser.id}
            name={advertiser.name}
            photo={verifiedPhoto(advertiser.image)?.src}
            /* El nombre ya encabeza el perfil; el avatar no repite texto. */
            label=""
            size={64}
          />
          <div className="advertiser-id">
            <h1>{advertiser.name}</h1>
            <p className="advertiser-badges">
              <span className="advertiser-badge">
                {agency ? (
                  <Building2 size={15} aria-hidden="true" />
                ) : (
                  <UserRound size={15} aria-hidden="true" />
                )}
                {agency ? "Inmobiliaria" : "Propietario"}
              </span>
              {advertiser.verified ? (
                <span className="advertiser-badge advertiser-verified">
                  <BadgeCheck size={15} aria-hidden="true" />
                  {agency ? "Verificada" : "Verificado"}
                </span>
              ) : null}
            </p>
            <p className="advertiser-meta">
              <span className="advertiser-place">
                <MapPin size={14} aria-hidden="true" /> {place}
              </span>
              <span>
                Se unió en{" "}
                {memberSince.format(new Date(advertiser.memberSince))}
              </span>
            </p>
          </div>
        </div>

        {advertiser.bio ? (
          <p className="advertiser-bio">{advertiser.bio}</p>
        ) : null}

        {advertiser.legalName && advertiser.legalName !== advertiser.name ? (
          <dl className="advertiser-facts">
            <div>
              <dt>Razón social</dt>
              <dd>{advertiser.legalName}</dd>
            </div>
          </dl>
        ) : null}
      </header>

      <section
        id="viviendas"
        className="advertiser-listings"
        aria-labelledby="advertiser-listings-title"
      >
        <div className="section-heading">
          <h2 id="advertiser-listings-title">{listingCount}</h2>
        </div>
        <PublicCards
          items={listings}
          eagerFirst
          userId={
            session?.user.status === "ACTIVE" ? session.user.id : undefined
          }
        />
        <Pagination
          page={currentPage}
          pageCount={pageCount}
          buildHref={(next) => profilePath(id, next) + "#viviendas"}
        />
      </section>

      <p className="privacy-note">
        <ShieldCheck size={17} aria-hidden="true" /> El contacto se acuerda por
        mensaje privado desde cada vivienda. No publicamos teléfonos ni
        direcciones exactas.
      </p>
    </div>
  );
}
