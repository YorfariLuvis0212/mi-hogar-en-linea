import { PROPERTY_TYPES, PROPERTY_TYPE_LABELS } from "@mh/contracts";
import { formatCurrency } from "@/lib/format";
import type { PropertySearchFilters } from "./service";

export type SearchParams = Record<string, string | string[] | undefined>;
const propertyOrderOptions = [
  { value: "recientes", label: "Más recientes" },
  { value: "menor-precio", label: "Menor precio" },
  { value: "mayor-precio", label: "Mayor precio" },
];

export function propertyOrders(query: string) {
  return query
    ? [{ value: "", label: "Relevancia" }, ...propertyOrderOptions]
    : [{ value: "", label: "Más recientes" }, ...propertyOrderOptions.slice(1)];
}

export const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export const propertyPath = (item: { id: string; title: string }) =>
  "/inmuebles/" + slugify(item.title) + "--" + encodeURIComponent(item.id);
export function first(params: SearchParams, key: string) {
  const value = params[key];
  return (Array.isArray(value) ? value[0] : value)?.trim().slice(0, 100) ?? "";
}
function integer(value: string, max: number) {
  if (!/^\d+$/.test(value)) return undefined;
  return Math.min(Number(value), max);
}

function price(value: string) {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value)) return undefined;
  return Math.min(Number(value), 1e9);
}
export function readFilters(params: SearchParams): PropertySearchFilters {
  const type = PROPERTY_TYPES.find(
    (type) => slugify(PROPERTY_TYPE_LABELS[type]) === first(params, "tipo"),
  );
  const sector = first(params, "sector").replace(/-/g, " ");
  return {
    q: first(params, "q"),
    neighborhood: sector,
    type,
    minPrice: price(first(params, "precioMin")),
    maxPrice: price(first(params, "precioMax")),
    bedrooms: integer(first(params, "habitaciones"), 30),
    bathrooms: integer(first(params, "banos"), 30),
    parking: first(params, "caracteristica") === "parqueadero",
    sort:
      propertyOrderOptions.find(({ value }) => value === first(params, "orden"))
        ?.value ?? "",
    page: Math.max(1, integer(first(params, "pagina"), 100000) ?? 1),
  };
}

export function appliedPropertyFilters(
  params: SearchParams,
  filters = readFilters(params),
) {
  const type = PROPERTY_TYPES.find((entry) => entry === filters.type);
  const labels = [
    ["q", filters.q && `Búsqueda · ${filters.q}`],
    ["sector", filters.neighborhood],
    ["tipo", type && PROPERTY_TYPE_LABELS[type]],
    [
      "precioMin",
      filters.minPrice == null
        ? ""
        : `Desde ${formatCurrency(Math.ceil(filters.minPrice))}`,
    ],
    [
      "precioMax",
      filters.maxPrice == null
        ? ""
        : `Hasta ${formatCurrency(Math.floor(filters.maxPrice))}`,
    ],
    [
      "habitaciones",
      filters.bedrooms ? `${filters.bedrooms}+ habitaciones` : "",
    ],
    ["banos", filters.bathrooms ? `${filters.bathrooms}+ baños` : ""],
    ["caracteristica", filters.parking ? "Con parqueadero" : ""],
  ] as const;

  return labels.flatMap(([key, label]) =>
    label
      ? [{ key, label, href: pageLink({ ...params, [key]: undefined }, 1) }]
      : [],
  );
}
export function pageLink(params: SearchParams, page: number) {
  const query = new URLSearchParams();
  for (const key of [
    "q",
    "sector",
    "tipo",
    "precioMin",
    "precioMax",
    "habitaciones",
    "banos",
    "caracteristica",
    "orden",
  ]) {
    const value = first(params, key);
    if (value) query.set(key, value);
  }
  if (page > 1) query.set("pagina", String(page));
  return "/inmuebles" + (query.size ? "?" + query : "");
}
