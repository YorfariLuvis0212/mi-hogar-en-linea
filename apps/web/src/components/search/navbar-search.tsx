"use client";

import { ArrowUpRight, Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

import { formatCurrency } from "@/lib/format";
import { pageLink } from "@/modules/properties/public-search";
import type { PropertySuggestion } from "@/modules/properties/search-terms";

type SuggestionResult = {
  query: string;
  items: PropertySuggestion[];
  failed?: boolean;
};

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
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [result, setResult] = useState<SuggestionResult>();
  const term = query.trim();
  const expanded = open && term.length >= 2;
  const matching = result?.query === term ? result : undefined;
  const items = matching?.items ?? [];
  const selected = items[active];

  useEffect(() => {
    if (!expanded || matching) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      try {
        const response = await fetch(
          "/api/inmuebles/sugerencias?" + new URLSearchParams({ q: term }),
          { signal: controller.signal },
        );
        if (!response.ok) throw new Error("Búsqueda no disponible");
        const reply: PropertySuggestion[] = await response.json();
        if (!controller.signal.aborted)
          setResult({ query: term, items: reply });
      } catch {
        if (!controller.signal.aborted)
          setResult({ query: term, items: [], failed: true });
      }
    }, 230);
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [expanded, matching, term]);

  useEffect(() => {
    if (expanded && selected)
      document
        .getElementById(listId + "-" + active)
        ?.scrollIntoView({ block: "nearest" });
  }, [active, expanded, listId, selected]);

  function go(href: string) {
    setOpen(false);
    setActive(-1);
    router.push(href);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape" && expanded) {
      event.preventDefault();
      setOpen(false);
      setActive(-1);
    }
    if (event.key === "Enter" && expanded && selected) {
      event.preventDefault();
      go(selected.href);
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (term.length < 2) return;
      event.preventDefault();
      setOpen(true);
      if (!items.length) return;
      const direction = event.key === "ArrowDown" ? 1 : -1;
      setActive((current) =>
        current < 0
          ? direction > 0
            ? 0
            : items.length - 1
          : (current + direction + items.length) % items.length,
      );
    }
  }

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
          go(pageLink({ q: term }, 1));
        }}
      >
        <input
          ref={input}
          type="search"
          role="combobox"
          aria-label="Buscar por título o barrio"
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={expanded ? listId : undefined}
          aria-activedescendant={
            expanded && selected ? listId + "-" + active : undefined
          }
          name="q"
          placeholder="Buscar por título o barrio"
          maxLength={100}
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            setOpen(false);
            setActive(-1);
          }}
          onKeyDown={onKeyDown}
        />
        {query && (
          <button
            type="button"
            aria-label="Borrar búsqueda"
            onClick={() => {
              setQuery("");
              setActive(-1);
              setResult(undefined);
              input.current?.focus();
            }}
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
        <button type="submit" aria-label="Buscar vivienda">
          <Search size={17} aria-hidden="true" />
        </button>
      </form>
      {expanded && (
        <div className="nav-search-popup">
          <p
            role="status"
            className={items.length ? "sr-only" : "nav-search-status"}
          >
            {matching?.failed
              ? "Sugerencias no disponibles. Puedes enviar la búsqueda."
              : !matching
                ? "Buscando viviendas…"
                : items.length
                  ? `${items.length} sugerencias disponibles. Usa las flechas para recorrerlas.`
                  : "No hay sugerencias. Prueba otro título o barrio."}
          </p>
          <ul id={listId} role="listbox" aria-label="Viviendas sugeridas">
            {items.map((item, index) => (
              <li
                key={item.id}
                id={listId + "-" + index}
                role="option"
                aria-selected={index === active}
                onMouseMove={() => setActive(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => go(item.href)}
              >
                <span className="nav-suggestion-copy">
                  <strong>{item.title}</strong>
                  <span>
                    {item.neighborhood} · {formatCurrency(item.price)} / mes
                  </span>
                </span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
