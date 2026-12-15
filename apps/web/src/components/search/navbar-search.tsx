"use client";

import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { SearchBox } from "@/components/search/search-box";
import { pageLink } from "@/modules/properties/public-search";

export function NavbarSearch() {
  const pathname = usePathname();
  const params = useSearchParams();
  // La portada ya tiene el buscador del hero: dos formularios con el mismo
  // destino compiten por la atención y alargan el encabezado en móvil.
  if (pathname === "/") return null;
  const query =
    pathname === "/inmuebles" ? (params.get("q") ?? "").slice(0, 100) : "";
  return <SearchForm key={pathname + ":" + query} initialQuery={query} />;
}

function SearchForm({ initialQuery }: { initialQuery: string }) {
  const router = useRouter();

  return (
    <div className="nav-search-box">
      <form
        action="/inmuebles"
        method="get"
        role="search"
        aria-label="Buscar en el catálogo"
        className="nav-search"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget).get("q");
          const query =
            typeof data === "string" ? data.trim().slice(0, 100) : "";
          router.push(pageLink({ q: query }, 1));
        }}
      >
        <SearchBox initialQuery={initialQuery} variant="nav" />
        <button type="submit" aria-label="Buscar vivienda">
          <Search size={17} aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
