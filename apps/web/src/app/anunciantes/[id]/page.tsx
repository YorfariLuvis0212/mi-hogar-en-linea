import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { AppAvatar } from "@/components/ui/app-avatar";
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

const lookup = cache(getAdvertiserProfile);

export async function generateMetadata({
  params,
}: PageProps<"/anunciantes/[id]">) {
  const { id } = await params;
  const profile = await lookup(id);
  if (!profile)
    return { title: "Anunciante no disponible", robots: { index: false } };
  const { advertiser, total } = profile;
  const city = advertiser.city ?? "Quibdó";
  const count = `${total} ${total === 1 ? "vivienda publicada" : "viviendas publicadas"} en arriendo`;
  return publicMetadata(
    "/anunciantes/" + id,
    advertiser.name,
    `${advertiser.accountType === "AGENCY" ? "Inmobiliaria" : "Propietario"} con ${count} en ${city}.`,
  );
}

export default async function AdvertiserPage({
  params,
}: PageProps<"/anunciantes/[id]">) {
  const { id } = await params;
  const profile = await lookup(id);
  if (!profile) notFound();

  const session = await getSession();
  const { advertiser, listings, total } = profile;
  const agency = advertiser.accountType === "AGENCY";

  return (
    <div className="public-wrap advertiser-page">
      <Link className="text-link detail-back" href="/inmuebles">
        <ArrowLeft size={15} aria-hidden="true" /> Volver al catálogo
      </Link>

      <header className="advertiser-head">
        <AppAvatar
          seed={advertiser.id}
          name={advertiser.name}
          photo={verifiedPhoto(advertiser.image)?.src}
          label={"Avatar de " + advertiser.name}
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
            {advertiser.neighborhood ? advertiser.neighborhood + " · " : ""}
            {advertiser.city ?? "Quibdó"} · En Mi Hogar en Línea desde{" "}
            {memberSince.format(new Date(advertiser.memberSince))}
          </p>
        </div>
      </header>

      {advertiser.bio ? (
        <p className="advertiser-bio">{advertiser.bio}</p>
      ) : null}

      <dl className="advertiser-stats">
        <div>
          <dt>Viviendas en arriendo</dt>
          <dd>{total}</dd>
        </div>
        {advertiser.legalName && advertiser.legalName !== advertiser.name ? (
          <div>
            <dt>Razón social</dt>
            <dd>{advertiser.legalName}</dd>
          </div>
        ) : null}
      </dl>

      <section
        className="advertiser-listings"
        aria-labelledby="advertiser-listings-title"
      >
        <div className="section-heading">
          <div>
            <h2 id="advertiser-listings-title">
              Viviendas de {advertiser.name}
            </h2>
          </div>
        </div>
        <PublicCards
          items={listings}
          userId={
            session?.user.status === "ACTIVE" ? session.user.id : undefined
          }
        />
        {total > listings.length ? (
          <p className="section-note">
            Mostramos las {listings.length} publicaciones más recientes de{" "}
            {total}.
          </p>
        ) : null}
      </section>

      <p className="privacy-note">
        <ShieldCheck size={17} aria-hidden="true" /> El contacto se acuerda por
        mensaje privado desde cada vivienda. No publicamos teléfonos ni
        direcciones exactas.
      </p>
    </div>
  );
}
