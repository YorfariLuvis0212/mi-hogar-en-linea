import Link from "next/link";
import {
  ArrowUpRight,
  Heart,
  MessageCircle,
  Search,
  ShieldCheck,
} from "lucide-react";

import { SearchFields } from "@/components/search/search-fields";
import { InventoryState } from "@/components/feedback/inventory-state";
import { formatCurrency } from "@/lib/format";
import { JsonLd } from "@/lib/structured-data";
import { absoluteUrl, siteDescription, siteName, siteUrl } from "@/lib/site";
import { PublicCards } from "@/modules/properties/public-cards";
import {
  countPublicProperties,
  getFeaturedProperties,
  listNeighborhoodPrices,
  listNeighborhoods,
} from "@/modules/properties/service";
import { getSession } from "@/modules/identity/session";
import { loadInbox } from "@/modules/messaging/service";
import { publicMetadata } from "@/lib/public-metadata";

const number = new Intl.NumberFormat("es-CO");

export const metadata = publicMetadata(
  "/",
  "Viviendas en arriendo en Quibdó",
  "Busca por barrio y presupuesto y contacta con quien publica la vivienda.",
);

const steps = [
  {
    icon: Search,
    title: "Busca por barrio",
    text: "Filtra por sector, presupuesto y número de habitaciones.",
  },
  {
    icon: Heart,
    title: "Guarda y compara",
    text: "Revisa fotos, características y guarda las viviendas que te interesen.",
  },
  {
    icon: MessageCircle,
    title: "Contacta directo",
    text: "Escribe al anunciante y acuerda la visita sin intermediarios.",
  },
];

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": siteUrl + "/#organization",
    name: siteName,
    url: siteUrl,
    logo: absoluteUrl("/brand/logo-full.webp"),
    description: siteDescription,
    areaServed: {
      "@type": "City",
      name: "Quibdó",
      containedInPlace: { "@type": "AdministrativeArea", name: "Chocó" },
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "atención al usuario",
      url: absoluteUrl("/contacto"),
      availableLanguage: ["es-CO"],
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": siteUrl + "/#website",
    name: siteName,
    url: siteUrl,
    inLanguage: "es-CO",
    description: siteDescription,
    publisher: { "@id": siteUrl + "/#organization" },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: absoluteUrl("/inmuebles") + "?q={search_term_string}",
      },
      "query-input": "required name=search_term_string",
    },
  },
];

export default async function Home() {
  const [items, sectors, prices, total, session] = await Promise.all([
    getFeaturedProperties(6).catch(() => null),
    listNeighborhoods().catch(() => []),
    listNeighborhoodPrices(5).catch(() => []),
    countPublicProperties().catch(() => null),
    getSession(),
  ]);
  const priceMax = Math.max(1, ...prices.map((row) => row.median));
  const account =
    session?.user.status === "ACTIVE"
      ? await loadInbox(session.user.id, 1)
      : null;
  const newMessages = account?.unreadMessages ?? 0;

  return (
    <>
      <JsonLd data={structuredData} />

      <section className="search-hero">
        <div className="public-wrap">
          <div className="hero-copy">
            <h1>Viviendas en arriendo en Quibdó</h1>
            <p className="hero-description">
              Busca por barrio y presupuesto. Habla directamente con quien
              publica.
            </p>
            {total ? (
              <p className="hero-facts">
                <strong>{number.format(total)}</strong>{" "}
                {total === 1 ? "vivienda publicada" : "viviendas publicadas"}
                {sectors.length > 0 ? (
                  <>
                    {" "}
                    en <strong>{number.format(sectors.length)}</strong>{" "}
                    {sectors.length === 1 ? "barrio" : "barrios"}
                  </>
                ) : null}
              </p>
            ) : null}
          </div>

          <div className="search-box">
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
          <div>
            <h2>Viviendas recientes</h2>
          </div>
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

      {prices.length > 1 ? (
        <section
          className="public-wrap home-prices"
          aria-labelledby="home-prices-title"
        >
          <div className="section-heading">
            <div>
              <h2 id="home-prices-title">Precio de arriendo por barrio</h2>
              <p className="section-note">
                Mediana de las viviendas publicadas hoy y precio más bajo del
                barrio.
              </p>
            </div>
            <Link className="text-link" href="/inmuebles">
              Comparar en el catálogo <ArrowUpRight size={16} />
            </Link>
          </div>
          <ul className="price-bars">
            {prices.map((row) => (
              <li key={row.neighborhood}>
                <Link
                  href={
                    "/inmuebles?sector=" + encodeURIComponent(row.neighborhood)
                  }
                >
                  <span className="price-bar-head">
                    <span className="price-bar-name">{row.neighborhood}</span>
                    <strong className="price-bar-value">
                      {formatCurrency(row.median)}
                      <small> / mes</small>
                    </strong>
                  </span>
                  <span className="price-bar-track" aria-hidden="true">
                    <i
                      style={{
                        width: `${Math.max(6, (row.median / priceMax) * 100)}%`,
                      }}
                    />
                  </span>
                  <span className="price-bar-foot">
                    Desde {formatCurrency(row.from)} · {row.count}{" "}
                    {row.count === 1 ? "vivienda" : "viviendas"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="public-wrap home-steps">
        <div className="section-heading">
          <div>
            <h2>Encontrar hogar, sin vueltas</h2>
          </div>
          <Link className="text-link" href="/como-funciona">
            Ver la guía completa <ArrowUpRight size={16} />
          </Link>
        </div>
        <ol className="step-grid">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <li key={step.title}>
                <div className="step-top">
                  <span className="step-icon">
                    <Icon size={21} aria-hidden="true" />
                  </span>
                  <span className="step-number" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="public-wrap home-cta-wrap">
        <div className="home-cta">
          <div>
            <h2>¿Tienes una vivienda para arrendar?</h2>
            <p>
              Publica gratis, recibe mensajes y organiza las visitas desde tu
              panel. La dirección exacta solo se comparte en privado.
            </p>
          </div>
          <div className="home-cta-actions">
            <Link className="action" href="/panel/inmuebles/nuevo">
              Publicar vivienda <ArrowUpRight size={17} />
            </Link>
            <Link className="text-link" href="/como-funciona">
              Cómo funciona
            </Link>
          </div>
        </div>
      </section>

      {session?.user.status === "ACTIVE" ? (
        <Link
          className="chat-fab"
          href="/panel/mensajes"
          aria-label={
            newMessages > 0 ? `Mensajes, ${newMessages} sin leer` : "Mensajes"
          }
          data-tip={
            newMessages > 0
              ? `Mensajes · ${newMessages} sin leer`
              : "Abrir mensajes"
          }
        >
          <MessageCircle size={20} aria-hidden="true" />
          <span className="chat-fab-label">Mensajes</span>
          {newMessages > 0 ? (
            <span className="chat-fab-count" aria-hidden="true">
              {newMessages > 9 ? "9+" : newMessages}
            </span>
          ) : null}
        </Link>
      ) : null}
    </>
  );
}
