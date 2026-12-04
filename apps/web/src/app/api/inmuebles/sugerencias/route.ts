import { first, propertyPath } from "@/modules/properties/public-search";
import { suggestProperties } from "@/modules/properties/service";

export async function GET(request: Request) {
  const query = first(
    { q: new URL(request.url).searchParams.get("q") ?? "" },
    "q",
  );
  try {
    const rows = await suggestProperties(query);
    return Response.json(
      rows.map((row) => ({ ...row, href: propertyPath(row) })),
    );
  } catch {
    return Response.json({ error: "Búsqueda no disponible." }, { status: 503 });
  }
}
