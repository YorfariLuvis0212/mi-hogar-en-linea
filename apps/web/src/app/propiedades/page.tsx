import { redirect } from "next/navigation";
import { parseSearchParams } from "@/modules/properties/filters";
import { PROPERTY_TYPE_LABELS, type PropertyTypeValue } from "@mh/contracts";
import { slugify } from "@/modules/properties/public-search";
export default async function LegacyCatalog({
  searchParams,
}: PageProps<"/propiedades">) {
  const p = parseSearchParams(await searchParams);
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries({
    q: p.q,
    sector: p.neighborhood,
    tipo: p.type
      ? slugify(PROPERTY_TYPE_LABELS[p.type as PropertyTypeValue])
      : undefined,
    precioMin: p.minPrice,
    precioMax: p.maxPrice,
    habitaciones: p.bedrooms,
    pagina: p.page > 1 ? p.page : undefined,
  })) {
    if (v !== undefined && v !== "") q.set(k, String(v));
  }
  redirect("/inmuebles" + (q.size ? "?" + q : ""));
}
