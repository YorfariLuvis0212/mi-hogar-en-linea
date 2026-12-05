import Link from "next/link";
import { redirect } from "next/navigation";
import { X } from "lucide-react";
import { Pagination } from "@/components/pagination";
import { CatalogOrder } from "@/components/search/catalog-order";
import { PublicCards } from "@/modules/properties/public-cards";
import { SearchFields } from "@/components/search/search-fields";
import { MobileFilters } from "@/components/search/mobile-filters";
import { InventoryState } from "@/components/feedback/inventory-state";
import {
  appliedPropertyFilters,
  first,
  readFilters,
  pageLink,
} from "@/modules/properties/public-search";
import {
  searchProperties,
  listNeighborhoods,
} from "@/modules/properties/service";
import { getSession } from "@/modules/identity/session";
import { publicMetadata } from "@/lib/public-metadata";
export const metadata = publicMetadata(
  "/inmuebles",
  "Catálogo de viviendas",
  "Compara arriendos por precio, sector y características en Quibdó.",
);
export default async function Catalog({
  searchParams,
}: PageProps<"/inmuebles">) {
  const params = await searchParams;
  const navigationKeys = [
    "q",
    "sector",
    "tipo",
    "precioMin",
    "precioMax",
    "habitaciones",
    "banos",
    "caracteristica",
    "orden",
    "pagina",
  ] as const;
  if (
    navigationKeys.some(
      (key) => params[key] !== undefined && !first(params, key),
    )
  )
    redirect(pageLink(params, 1));
  const filters = readFilters(params);
  const [result, sectors, session] = await Promise.all([
    searchProperties(filters).catch(() => null),
    listNeighborhoods().catch(() => []),
    getSession(),
  ]);
  if (result && result.page > result.pageCount)
    redirect(pageLink(params, result.pageCount));

  const applied = appliedPropertyFilters(params, filters);
  const clearHref = pageLink({ orden: filters.sort }, 1);
  return (
    <section className="public-wrap public-page">
      <h1>Viviendas en arriendo</h1>
      <div className="catalog-layout">
        <aside className="desktop-filters">
          <h2>Filtros</h2>
          <SearchFields
            key={pageLink(params, 1)}
            full
            showOrder={false}
            params={params}
            sectors={sectors}
          />
        </aside>
        <div className="catalog-results">
          <div className="results-head">
            <h2>
              {result
                ? result.total +
                  " " +
                  (result.total === 1 ? "vivienda" : "viviendas")
                : "Resultados"}
            </h2>
            <div className="catalog-order">
              <CatalogOrder params={params} selected={filters.sort ?? ""} />
            </div>
            <div className="mobile-filters">
              <MobileFilters
                formId="catalog-mobile-search"
                clearHref={applied.length ? clearHref : undefined}
              >
                <SearchFields
                  key={pageLink(params, 1)}
                  full
                  params={params}
                  sectors={sectors}
                  prefix="mobile"
                  externalSubmitId="catalog-mobile-search"
                />
              </MobileFilters>
            </div>
          </div>
          {applied.length > 0 && (
            <div className="catalog-applied">
              <ul aria-label="Filtros aplicados">
                {applied.map(({ key, label, href }) => (
                  <li key={key}>
                    <Link href={href} aria-label={`Quitar filtro ${label}`}>
                      <span>{label}</span>
                      <X size={14} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link className="text-link" href={clearHref}>
                Limpiar filtros
              </Link>
            </div>
          )}
          {result?.items.length ? (
            <PublicCards
              items={result.items}
              eagerFirst
              userId={
                session?.user.status === "ACTIVE" ? session.user.id : undefined
              }
            />
          ) : (
            <InventoryState
              error={!result}
              filtered={applied.length > 0}
              clearHref={clearHref}
              currentHref={pageLink(params, filters.page ?? 1)}
            />
          )}
          {result && (
            <Pagination
              page={result.page}
              pageCount={result.pageCount}
              buildHref={(page) => pageLink(params, page)}
            />
          )}
        </div>
      </div>
    </section>
  );
}
