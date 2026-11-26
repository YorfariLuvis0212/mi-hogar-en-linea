import { PROPERTY_TYPES, PROPERTY_TYPE_LABELS } from "@mh/contracts";
import type { PropertySearchFilters } from "./service";

export type SearchParams = Record<string, string | string[] | undefined>;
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
export function readFilters(params: SearchParams): PropertySearchFilters {
  const type = PROPERTY_TYPES.find(
    (type) => slugify(PROPERTY_TYPE_LABELS[type]) === first(params, "tipo"),
  );
  const sector = first(params, "sector").replace(/-/g, " ");
  return {
    q: first(params, "q"),
    neighborhood: sector,
    type,
    minPrice: integer(first(params, "precioMin"), 1e9),
    maxPrice: integer(first(params, "precioMax"), 1e9),
    bedrooms: integer(first(params, "habitaciones"), 30),
    bathrooms: integer(first(params, "banos"), 30),
    parking: first(params, "caracteristica") === "parqueadero",
    sort: first(params, "orden"),
    page: Math.max(1, integer(first(params, "pagina"), 100000) ?? 1),
  };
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
