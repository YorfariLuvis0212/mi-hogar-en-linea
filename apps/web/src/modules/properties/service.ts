import { prisma, Prisma } from "@mh/database";
import { PROPERTY_TYPES, type PropertyTypeValue } from "@mh/contracts";
import { foldText } from "@/lib/highlight";
import { propertySearchTerms, type PropertySuggestion } from "./search-terms";

/**
 * Solo las publicaciones aprobadas y disponibles son visibles al público.
 *
 * En desarrollo se muestran los inmuebles del seed para poder revisar el
 * catálogo; en producción los usuarios de demostración quedan excluidos.
 * La revisión visual de un build de producción puede habilitarlos de forma
 * explícita con `MH_SHOW_DEMO=1`; esa variable nunca debe definirse en un
 * despliegue real.
 */
const excludeDemoOwners =
  process.env.NODE_ENV === "production" && process.env.MH_SHOW_DEMO !== "1";
const demoOwnerFilter: Prisma.UserWhereInput = excludeDemoOwners
  ? { NOT: { email: { endsWith: "@demo.mihogar.co", mode: "insensitive" } } }
  : {};

export const PUBLIC_WHERE = {
  moderationStatus: "APPROVED",
  availability: "AVAILABLE",
  owner: {
    status: "ACTIVE",
    ...demoOwnerFilter,
  },
} satisfies Prisma.PropertyWhereInput;

export type PropertyListItem = {
  id: string;
  title: string;
  price: string;
  type: PropertyTypeValue;
  bedrooms: number;
  bathrooms: number;
  areaM2: number | null;
  city: string;
  neighborhood: string;
  coverUrl: string | null;
  ownerName: string;
  publishedAt: string | null;
};

export type PropertySearchFilters = {
  q?: string;
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  neighborhood?: string;
  bathrooms?: number;
  parking?: boolean;
  sort?: string;
  page?: number;
  pageSize?: number;
};

export type PropertySearchResult = {
  items: PropertyListItem[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
};

export const LIST_INCLUDE = {
  media: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
  owner: { select: { name: true } },
} satisfies Prisma.PropertyInclude;

export function toListItem(row: {
  id: string;
  title: string;
  price: Prisma.Decimal;
  type: PropertyTypeValue;
  bedrooms: number;
  bathrooms: number;
  areaM2: number | null;
  city: string;
  neighborhood: string;
  publishedAt: Date | null;
  media: { url: string }[];
  owner: { name: string };
}): PropertyListItem {
  return {
    id: row.id,
    title: row.title,
    price: row.price.toString(),
    type: row.type,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    areaM2: row.areaM2,
    city: row.city,
    neighborhood: row.neighborhood,
    coverUrl: row.media[0]?.url ?? null,
    ownerName: row.owner.name,
    publishedAt: row.publishedAt?.toISOString() ?? null,
  };
}

function buildWhere(filters: PropertySearchFilters): Prisma.PropertyWhereInput {
  const where: Prisma.PropertyWhereInput = { ...PUBLIC_WHERE };

  if (
    filters.type &&
    (PROPERTY_TYPES as readonly string[]).includes(filters.type)
  ) {
    where.type = filters.type as PropertyTypeValue;
  }

  if (filters.minPrice != null || filters.maxPrice != null) {
    where.price = {
      ...(filters.minPrice != null ? { gte: filters.minPrice } : {}),
      ...(filters.maxPrice != null ? { lte: filters.maxPrice } : {}),
    };
  }

  if (filters.bedrooms != null && filters.bedrooms > 0) {
    where.bedrooms = { gte: filters.bedrooms };
  }

  if (filters.neighborhood) {
    where.neighborhood = { equals: filters.neighborhood, mode: "insensitive" };
  }

  if (filters.bathrooms) where.bathrooms = { gte: filters.bathrooms };
  if (filters.parking) where.parkingSpaces = { gt: 0 };
  return where;
}

function searchText(filters: PropertySearchFilters, terms: string[]) {
  const type = PROPERTY_TYPES.find((value) => filters.type === value);
  const accents = "áéíóúüñÁÉÍÓÚÜÑ";
  const plain = "aeiouunaeiouun";
  const scope = [
    Prisma.sql`p."moderationStatus" = 'APPROVED' AND p.availability = 'AVAILABLE' AND u.status = 'ACTIVE'`,
    excludeDemoOwners
      ? Prisma.sql`u.email NOT ILIKE '%@demo.mihogar.co'`
      : null,
    type ? Prisma.sql`p.type = ${type}::"PropertyType"` : null,
    filters.minPrice != null
      ? Prisma.sql`p.price >= ${filters.minPrice}`
      : null,
    filters.maxPrice != null
      ? Prisma.sql`p.price <= ${filters.maxPrice}`
      : null,
    filters.bedrooms ? Prisma.sql`p.bedrooms >= ${filters.bedrooms}` : null,
    filters.bathrooms ? Prisma.sql`p.bathrooms >= ${filters.bathrooms}` : null,
    filters.parking ? Prisma.sql`p."parkingSpaces" > 0` : null,
    filters.neighborhood
      ? Prisma.sql`lower(translate(p.neighborhood, ${accents}, ${plain})) = ${foldText(filters.neighborhood)}`
      : null,
  ].filter((part) => part !== null);
  const phrase = terms.join(" ");
  const lexemes = terms.map(
    (term) => Prisma.sql`strpos(searchable, ${term}) > 0`,
  );
  const titleOrNeighborhood = terms.map(
    (term) =>
      Prisma.sql`strpos(headline, ${term}) > 0 OR strpos(sector, ${term}) > 0`,
  );
  return Prisma.sql`
    WITH inventory AS (
      SELECT p.id, p.title, p.neighborhood, p.price, p."publishedAt",
        lower(translate(p.title, ${accents}, ${plain})) AS headline,
        lower(translate(p.neighborhood, ${accents}, ${plain})) AS sector,
        lower(translate(concat_ws(' ', p.title, p.neighborhood, p.city, p.description),
          ${accents}, ${plain})) AS searchable
      FROM properties p JOIN users u ON u.id = p."ownerId"
      WHERE ${Prisma.join(scope, " AND ")}
    ), matches AS (
      SELECT id, title, neighborhood, price, "publishedAt",
        CASE
          WHEN headline = ${phrase} OR sector = ${phrase} THEN 0
          WHEN strpos(headline, ${phrase}) > 0 OR strpos(sector, ${phrase}) > 0 THEN 1
          WHEN (${Prisma.join(titleOrNeighborhood, ") AND (")}) THEN 2
          ELSE 3
        END AS relevance
      FROM inventory WHERE ${Prisma.join(lexemes, " AND ")}
    )
  `;
}

const recentSearchOrder = Prisma.sql`"publishedAt" DESC NULLS LAST, id ASC`;
const relevantSearchOrder = Prisma.sql`relevance ASC, ${recentSearchOrder}`;

export async function suggestProperties(query: string) {
  const terms = propertySearchTerms(query);
  if (terms.join("").length < 2) return [];
  const search = searchText({}, terms);
  // La portada se resuelve en la proyección final. Medido con EXPLAIN ANALYZE:
  // el plan ejecuta la subconsulta 5 veces, una por fila devuelta, tanto aquí
  // como dentro del CTE (PostgreSQL lo inlinea). Se deja en la proyección para
  // no depender de que el CTE se inlinee y no propagar la columna.
  return prisma.$queryRaw<Omit<PropertySuggestion, "href">[]>`
    ${search}
    SELECT id, title, neighborhood, price::text,
      (SELECT pm.url FROM property_media pm
        WHERE pm."propertyId" = matches.id
        ORDER BY pm.position ASC LIMIT 1) AS "coverUrl"
    FROM matches
    ORDER BY ${relevantSearchOrder} LIMIT 5
  `;
}

async function searchByText(
  filters: PropertySearchFilters,
  page: number,
  pageSize: number,
): Promise<PropertySearchResult> {
  const terms = propertySearchTerms(filters.q ?? "");
  if (!terms.length)
    return { items: [], total: 0, page, pageSize, pageCount: 1 };

  const order =
    filters.sort === "menor-precio"
      ? Prisma.sql`price ASC, id ASC`
      : filters.sort === "mayor-precio"
        ? Prisma.sql`price DESC, id ASC`
        : filters.sort === "recientes"
          ? recentSearchOrder
          : relevantSearchOrder;
  const search = searchText(filters, terms);
  const [result] = await prisma.$queryRaw<
    { ids: string[] | null; total: number }[]
  >`
    ${search},
    result_page AS (
      SELECT id, row_number() OVER (ORDER BY ${order}) AS position
      FROM matches ORDER BY ${order}
      LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}
    )
    SELECT (SELECT array_agg(id ORDER BY position) FROM result_page) AS ids,
      (SELECT count(*)::int FROM matches) AS total
  `;
  const ids = result?.ids ?? [];
  const total = result?.total ?? 0;
  const rows = ids.length
    ? await prisma.property.findMany({
        where: { ...PUBLIC_WHERE, id: { in: ids } },
        include: LIST_INCLUDE,
      })
    : [];
  const entries = new Map(rows.map((row) => [row.id, toListItem(row)]));
  return {
    items: ids.flatMap((id) => entries.get(id) ?? []),
    total,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function searchProperties(
  filters: PropertySearchFilters,
): Promise<PropertySearchResult> {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(24, Math.max(1, filters.pageSize ?? 12));
  if (filters.q) return searchByText(filters, page, pageSize);
  const where = buildWhere(filters);
  if (filters.neighborhood) {
    // Prisma no compara sin tildes; se resuelven los nombres reales y se
    // filtra por ellos para que «medano» encuentre «Médano».
    const names = await matchingNeighborhoods(filters.neighborhood);
    if (names.length) where.neighborhood = { in: names };
  }

  const [rows, total] = await Promise.all([
    prisma.property.findMany({
      where,
      orderBy:
        filters.sort === "menor-precio"
          ? [{ price: "asc" }, { id: "asc" }]
          : filters.sort === "mayor-precio"
            ? [{ price: "desc" }, { id: "asc" }]
            : [{ publishedAt: "desc" }, { id: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: LIST_INCLUDE,
    }),
    prisma.property.count({ where }),
  ]);

  return {
    items: rows.map(toListItem),
    total,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getFeaturedProperties(
  limit = 6,
): Promise<PropertyListItem[]> {
  const rows = await prisma.property.findMany({
    where: PUBLIC_WHERE,
    orderBy: [{ publishedAt: "desc" }],
    take: limit,
    include: LIST_INCLUDE,
  });
  return rows.map(toListItem);
}

export async function listNeighborhoods(limit = 20): Promise<string[]> {
  const rows = await prisma.property.findMany({
    where: PUBLIC_WHERE,
    distinct: ["neighborhood"],
    orderBy: { neighborhood: "asc" },
    take: limit,
    select: { neighborhood: true },
  });
  return rows.map((row) => row.neighborhood);
}

async function matchingNeighborhoods(value: string): Promise<string[]> {
  const folded = foldText(value.trim());
  if (!folded) return [];
  const rows = await prisma.property.findMany({
    where: PUBLIC_WHERE,
    distinct: ["neighborhood"],
    select: { neighborhood: true },
  });
  return rows
    .filter((row) => foldText(row.neighborhood) === folded)
    .map((row) => row.neighborhood);
}

export function countPublicProperties(): Promise<number> {
  return prisma.property.count({ where: PUBLIC_WHERE });
}

export type PropertyDetail = {
  id: string;
  title: string;
  description: string;
  price: string;
  type: PropertyTypeValue;
  bedrooms: number;
  bathrooms: number;
  parkingSpaces: number;
  areaM2: number | null;
  city: string;
  neighborhood: string;
  viewsCount: number;
  publishedAt: string | null;
  images: { url: string; altText: string | null }[];
  owner: { id: string; name: string; image: string | null };
  /** Dirección exacta: solo para el propietario o un moderador. */
  addressLine: string | null;
  /** Referencia del sector para el enlace al mapa; pública. */
  latitude: number | null;
  longitude: number | null;
};

export async function getPropertyDetail(
  id: string,
  viewer?: { id: string; role: string } | null,
): Promise<PropertyDetail | null> {
  const row = await prisma.property.findUnique({
    where: viewer ? { id } : { id, ...PUBLIC_WHERE },
    include: {
      media: { orderBy: { position: "asc" } },
      owner: { select: { id: true, name: true, image: true } },
    },
  });

  if (!row) return null;

  const isOwner = viewer?.id === row.ownerId;
  const isModerator =
    viewer?.role === "ADMIN" || viewer?.role === "SUPER_ADMIN";
  const isPublic =
    row.moderationStatus === "APPROVED" && row.availability === "AVAILABLE";

  if (!isPublic && !isOwner && !isModerator) return null;

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    price: row.price.toString(),
    type: row.type,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    parkingSpaces: row.parkingSpaces,
    areaM2: row.areaM2,
    city: row.city,
    neighborhood: row.neighborhood,
    viewsCount: row.viewsCount,
    publishedAt: row.publishedAt?.toISOString() ?? null,
    images: row.media
      .filter((media) => media.type === "IMAGE")
      .map((media) => ({ url: media.url, altText: media.altText })),
    owner: row.owner,
    addressLine: isOwner || isModerator ? (row.addressLine ?? null) : null,
    latitude: row.latitude,
    longitude: row.longitude,
  };
}

export type PublicAdvertiser = {
  id: string;
  name: string;
  image: string | null;
  accountType: "PERSON" | "AGENCY";
  verified: boolean;
  legalName: string | null;
  bio: string | null;
  city: string | null;
  neighborhood: string | null;
  memberSince: string;
};

export type AdvertiserProfile = {
  advertiser: PublicAdvertiser;
  listings: PropertyListItem[];
  total: number;
  page: number;
  pageCount: number;
};

/** Tamaño de página del perfil público; coincide con el del catálogo. */
export const ADVERTISER_PAGE_SIZE = 12;

/**
 * Perfil público de quien publica. No expone teléfono, correo, NIT ni la
 * dirección comercial: solo lo que ya describe al anunciante (nombre, tipo de
 * cuenta, verificación, presentación y ciudad/barrio) y sus viviendas activas,
 * de 12 en 12. Si no tiene publicaciones visibles, el perfil no existe para el
 * público.
 */
export async function getAdvertiserProfile(
  id: string,
  page = 1,
): Promise<AdvertiserProfile | null> {
  const user = await prisma.user.findFirst({
    where: { id, status: "ACTIVE", ...demoOwnerFilter },
    select: {
      id: true,
      name: true,
      image: true,
      accountType: true,
      verifiedAt: true,
      legalName: true,
      bio: true,
      city: true,
      neighborhood: true,
      createdAt: true,
    },
  });
  if (!user) return null;

  const where = { ...PUBLIC_WHERE, ownerId: id };
  const currentPage = Math.max(1, Math.floor(page) || 1);
  const [rows, total] = await Promise.all([
    prisma.property.findMany({
      where,
      include: LIST_INCLUDE,
      orderBy: [{ publishedAt: "desc" }, { id: "asc" }],
      skip: (currentPage - 1) * ADVERTISER_PAGE_SIZE,
      take: ADVERTISER_PAGE_SIZE,
    }),
    prisma.property.count({ where }),
  ]);
  if (!total) return null;

  return {
    advertiser: {
      id: user.id,
      name: user.name,
      image: user.image,
      accountType: user.accountType,
      verified: user.verifiedAt !== null,
      legalName: user.accountType === "AGENCY" ? user.legalName : null,
      bio: user.bio,
      city: user.city,
      neighborhood: user.neighborhood,
      memberSince: user.createdAt.toISOString(),
    },
    listings: rows.map(toListItem),
    total,
    page: currentPage,
    pageCount: Math.max(1, Math.ceil(total / ADVERTISER_PAGE_SIZE)),
  };
}

export type OwnerPropertyItem = PropertyListItem & {
  moderationStatus: string;
  availability: string;
  rejectionReason: string | null;
  favoriteCount: number;
  viewsCount: number;
};

export async function listPropertiesByOwner(
  ownerId: string,
): Promise<OwnerPropertyItem[]> {
  const rows = await prisma.property.findMany({
    where: { ownerId },
    orderBy: { updatedAt: "desc" },
    include: {
      media: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
      owner: { select: { name: true } },
      _count: { select: { favorites: true } },
    },
  });

  return rows.map((row) => ({
    ...toListItem(row),
    moderationStatus: row.moderationStatus,
    availability: row.availability,
    rejectionReason: row.rejectionReason,
    favoriteCount: row._count.favorites,
    viewsCount: row.viewsCount,
  }));
}

export async function countPropertiesByOwner(ownerId: string): Promise<number> {
  return prisma.property.count({ where: { ownerId } });
}

export type OwnerPortfolioStats = {
  total: number;
  published: number;
  review: number;
  paused: number;
  archived: number;
  views: number;
  favorites: number;
};

/** Métricas agregadas del portafolio de un propietario. */
export async function ownerPortfolioStats(
  ownerId: string,
): Promise<OwnerPortfolioStats> {
  const [properties, favorites] = await Promise.all([
    prisma.property.findMany({
      where: { ownerId },
      select: {
        moderationStatus: true,
        availability: true,
        viewsCount: true,
      },
    }),
    prisma.favorite.count({ where: { property: { ownerId } } }),
  ]);

  let published = 0;
  let review = 0;
  let paused = 0;
  let archived = 0;
  let views = 0;

  for (const property of properties) {
    views += property.viewsCount;
    if (property.moderationStatus === "ARCHIVED") archived += 1;
    else if (property.moderationStatus !== "APPROVED") review += 1;
    else if (property.availability === "PAUSED") paused += 1;
    else published += 1;
  }

  return {
    total: properties.length,
    published,
    review,
    paused,
    archived,
    views,
    favorites,
  };
}

/** Datos editables de un inmueble, restringido a su propietario o moderadores. */
export async function getEditableProperty(
  id: string,
  actorId: string,
  role: string,
) {
  const row = await prisma.property.findUnique({
    where: { id },
    include: { media: { orderBy: { position: "asc" } } },
  });
  if (!row) return null;

  const isOwner = row.ownerId === actorId;
  const isModerator = role === "ADMIN" || role === "SUPER_ADMIN";
  if (!isOwner && !isModerator) return null;

  return row;
}

export async function incrementPropertyViews(id: string): Promise<void> {
  await prisma.property.update({
    where: { id },
    data: { viewsCount: { increment: 1 } },
  });
}
