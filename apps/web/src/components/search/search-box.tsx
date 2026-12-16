"use client";

import { ArrowUpRight, House, Search, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

import { formatCurrency } from "@/lib/format";
import { highlightSegments } from "@/lib/highlight";
import { verifiedPhoto } from "@/lib/verified-media";
import type { PropertySuggestion } from "@/modules/properties/search-terms";

type SuggestionResult = {
  query: string;
  items: PropertySuggestion[];
  failed?: boolean;
};

/**
 * Campo de búsqueda compartido por la portada y el catálogo.
 *
 * - Un solo envío a la API después de que la persona deja de escribir.
 * - El borde y el cursor indican el campo activo; un giro indica la espera.
 * - La X borra y devuelve el foco al campo.
 * - Las sugerencias resaltan lo escrito, sin importar tildes ni mayúsculas.
 */
export function SearchBox({
  id,
  name = "q",
  initialQuery = "",
  placeholder = "Título, barrio o sector",
  ariaLabel = "Buscar por título o barrio",
  variant = "nav",
}: {
  id?: string;
  name?: string;
  initialQuery?: string;
  placeholder?: string;
  ariaLabel?: string;
  variant?: "nav" | "hero";
}) {
  const router = useRouter();
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const cache = useRef(new Map<string, SuggestionResult>());
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [result, setResult] = useState<SuggestionResult>();
  const term = query.trim();
  const expanded = open && term.length >= 2;
  const matching = result?.query === term ? result : undefined;
  const loading = expanded && !matching;
  const items = matching?.items ?? [];
  const selected = items[active];

  useEffect(() => {
    if (!expanded || matching) return;
    const cached = cache.current.get(term);
    if (cached) {
      setResult(cached);
      return;
    }
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      try {
        const response = await fetch(
          "/api/inmuebles/sugerencias?" + new URLSearchParams({ q: term }),
          { signal: controller.signal },
        );
        if (!response.ok) throw new Error("Búsqueda no disponible");
        const reply: PropertySuggestion[] = await response.json();
        if (controller.signal.aborted) return;
        const next = { query: term, items: reply };
        cache.current.set(term, next);
        setResult(next);
      } catch {
        if (!controller.signal.aborted)
          setResult({ query: term, items: [], failed: true });
      }
    }, 250);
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

  function clear() {
    setQuery("");
    setActive(-1);
    setResult(undefined);
    setOpen(true);
    input.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape" && expanded) {
      event.preventDefault();
      setOpen(false);
      setActive(-1);
      return;
    }
    if (event.key === "Enter" && expanded && selected) {
      event.preventDefault();
      go(selected.href);
      return;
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

  const status = matching?.failed
    ? "Sugerencias no disponibles. Puedes enviar la búsqueda."
    : !matching
      ? "Buscando viviendas…"
      : items.length
        ? `${items.length} sugerencias disponibles. Usa las flechas para recorrerlas.`
        : "No hay sugerencias. Prueba otro título o barrio.";

  return (
    <div className="search-box-shell" data-variant={variant}>
      <div
        className="search-input"
        data-busy={loading ? "true" : undefined}
        aria-busy={loading || undefined}
      >
        <Search
          className="search-input-icon"
          size={variant === "hero" ? 19 : 17}
          aria-hidden="true"
        />
        <input
          id={id}
          ref={input}
          type="search"
          role="combobox"
          aria-label={ariaLabel}
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={expanded ? listId : undefined}
          aria-activedescendant={
            expanded && selected ? listId + "-" + active : undefined
          }
          name={name}
          placeholder={placeholder}
          maxLength={100}
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => {
            const next = event.target.value;
            setQuery(next);
            setActive(-1);
            setOpen(true);
            if (next.trim().length < 2) setResult(undefined);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            setOpen(false);
            setActive(-1);
          }}
          onKeyDown={onKeyDown}
        />
        {loading ? (
          <span className="search-spinner" aria-hidden="true" />
        ) : null}
        {query ? (
          <button
            type="button"
            className="search-clear"
            aria-label="Borrar búsqueda"
            onMouseDown={(event) => event.preventDefault()}
            onClick={clear}
          >
            <X size={15} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {expanded ? (
        <div className="nav-search-popup search-popup">
          <p
            role="status"
            className={items.length ? "sr-only" : "nav-search-status"}
          >
            {status}
          </p>
          {items.length ? (
            <ul id={listId} role="listbox" aria-label="Viviendas sugeridas">
              {items.map((item, index) => {
                const photo = verifiedPhoto(item.coverUrl);
                return (
                  <li
                    key={item.id}
                    id={listId + "-" + index}
                    role="option"
                    aria-selected={index === active}
                    onMouseMove={() => setActive(index)}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => go(item.href)}
                  >
                    <span className="nav-suggestion-thumb" aria-hidden="true">
                      {photo ? (
                        <Image src={photo.src} alt="" fill sizes="44px" />
                      ) : (
                        <House size={16} />
                      )}
                    </span>
                    <span className="nav-suggestion-copy">
                      <strong>
                        {highlightSegments(item.title, term).map(
                          (segment, part) =>
                            segment.match ? (
                              <mark className="search-mark" key={part}>
                                {segment.text}
                              </mark>
                            ) : (
                              <span key={part}>{segment.text}</span>
                            ),
                        )}
                      </strong>
                      <span>
                        {highlightSegments(item.neighborhood, term).map(
                          (segment, part) =>
                            segment.match ? (
                              <mark className="search-mark" key={part}>
                                {segment.text}
                              </mark>
                            ) : (
                              <span key={part}>{segment.text}</span>
                            ),
                        )}{" "}
                        · {formatCurrency(item.price)} / mes
                      </span>
                    </span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
