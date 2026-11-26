import Link from "next/link";
import { Pagination } from "@/components/pagination";
import { PublicCards } from "@/modules/properties/public-cards";
import { SearchFields } from "@/components/search/search-fields";
import { MobileFilters } from "@/components/search/mobile-filters";
import { InventoryState } from "@/components/feedback/inventory-state";
import { readFilters, pageLink } from "@/modules/properties/public-search";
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
  const filters = readFilters(params);
  const [result, sectors, session] = await Promise.all([
    searchProperties(filters).catch(() => null),
    listNeighborhoods().catch(() => []),
    getSession(),
  ]);
  const filtered = pageLink(params, 1) !== "/inmuebles";
  return (
    <section className="public-wrap public-page">
      <p className="kicker">Quibdó, Chocó</p>
      <h1>Viviendas en arriendo</h1>
      <div className="catalog-layout">
        <aside className="desktop-filters">
          <h2>Filtros</h2>
          <SearchFields
            key={pageLink(params, 1)}
            full
            params={params}
            sectors={sectors}
          />
          <Link href="/inmuebles" className="text-link">
            Limpiar filtros
          </Link>
        </aside>
        <div>
          <div className="results-head">
            <h2>
              {result
                ? result.total +
                  " " +
                  (result.total === 1 ? "vivienda" : "viviendas")
                : "Resultados"}
            </h2>
            <div className="mobile-filters">
              <MobileFilters>
                <SearchFields
                  full
                  params={params}
                  sectors={sectors}
                  prefix="mobile"
                />
                <Link className="text-link" href="/inmuebles">
                  Limpiar filtros
                </Link>
              </MobileFilters>
            </div>
          </div>
          {result?.items.length ? (
            <PublicCards
              items={result.items}
              userId={
                session?.user.status === "ACTIVE" ? session.user.id : undefined
              }
            />
          ) : (
            <InventoryState error={!result} filtered={filtered} />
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
