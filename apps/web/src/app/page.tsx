import Link from "next/link";
import { ArrowUpRight, MapPin, ShieldCheck } from "lucide-react";
import { SearchFields } from "@/components/search/search-fields";
import { InventoryState } from "@/components/feedback/inventory-state";
import { PublicCards } from "@/modules/properties/public-cards";
import {
  getFeaturedProperties,
  listNeighborhoods,
} from "@/modules/properties/service";
import { getSession } from "@/modules/identity/session";
import { publicMetadata } from "@/lib/public-metadata";
export const metadata = publicMetadata(
  "/",
  "Viviendas en arriendo en Quibdó",
  "Busca por barrio y presupuesto y contacta con quien publica la vivienda.",
);
export default async function Home() {
  const [items, sectors, session] = await Promise.all([
    getFeaturedProperties(6).catch(() => null),
    listNeighborhoods(5).catch(() => []),
    getSession(),
  ]);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "Mi Hogar en Línea",
            inLanguage: "es-CO",
            url: process.env.NEXT_PUBLIC_APP_URL,
          }).replace(/</g, "\\u003c"),
        }}
      />
      <section className="search-hero">
        <div className="public-wrap">
          <p className="location">
            <MapPin size={16} /> Quibdó, Chocó
          </p>
          <h1>
            Viviendas en arriendo
            <br />
            en Quibdó<span aria-hidden="true">.</span>
          </h1>
          <p className="hero-description">
            Busca por barrio y presupuesto. Habla directamente con quien
            publica.
          </p>
          <div className="search-box">
            <div className="operation">
              <strong>Arriendo</strong>
              <button disabled>
                Compra <small>Próximamente</small>
              </button>
            </div>
            <SearchFields sectors={sectors} />
          </div>
          <div className="sectors">
            <strong>Sectores</strong>
            {(sectors.length ? sectors : ["La Yesquita", "Centro"]).map((s) => (
              <Link key={s} href={"/inmuebles?sector=" + encodeURIComponent(s)}>
                {s}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="public-wrap inventory-section">
        <div className="section-heading">
          <h2>Viviendas recientes</h2>
          <Link className="text-link" href="/inmuebles">
            Ver catálogo <ArrowUpRight size={16} />
          </Link>
        </div>
        {items?.length ? (
          <PublicCards
            items={items}
            userId={
              session?.user.status === "ACTIVE" ? session.user.id : undefined
            }
          />
        ) : (
          <InventoryState error={!items} />
        )}
        <p className="privacy-note">
          <ShieldCheck size={17} /> Mostramos el barrio. La dirección exacta se
          acuerda en privado.
        </p>
      </section>
    </>
  );
}
