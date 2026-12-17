import "dotenv/config";

import { prisma } from "@mh/database";

import { auth } from "../src/lib/auth";
import { DEMO_PROPERTY_PHOTOS } from "../src/lib/demo-photos";

/**
 * Datos de demostración para desarrollo. Idempotente: elimina los registros
 * creados por el propio seed (dominio `@demo.mihogar.co`) antes de recrearlos.
 *
 * No debe ejecutarse contra una base de datos de producción.
 */

const DEMO_DOMAIN = "@demo.mihogar.co";
const now = Date.now();
const DAY = 24 * 60 * 60 * 1000;
const at = (days: number, hours = 0) =>
  new Date(now + days * DAY + hours * 60 * 60 * 1000);

type DemoUser = {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: "USER" | "ADMIN" | "SUPER_ADMIN";
  accountType: "PERSON" | "AGENCY";
  intent: "RENT" | "LIST" | "BOTH";
  legalName?: string;
  nit?: string;
  companyAddress?: string;
  bio?: string;
  city?: string;
  neighborhood?: string;
  verified?: boolean;
  status?: "ACTIVE" | "SUSPENDED";
  statusReason?: string;
};

const users: DemoUser[] = [
  {
    name: "Administración",
    email: `admin${DEMO_DOMAIN}`,
    password: "Admin1234",
    phone: "+57 300 000 0000",
    role: "SUPER_ADMIN",
    accountType: "PERSON",
    intent: "BOTH",
    bio: "Equipo de Mi Hogar en Línea. Revisamos publicaciones, reportes y cuentas.",
    city: "Quibdó",
    neighborhood: "Centro",
  },
  {
    name: "Inmobiliaria Pacífico",
    email: `propietario1${DEMO_DOMAIN}`,
    password: "Propietario1234",
    phone: "+57 301 111 1111",
    role: "USER",
    accountType: "AGENCY",
    intent: "LIST",
    legalName: "Inmobiliaria Pacífico S.A.S.",
    nit: "900123456-7",
    companyAddress: "Calle 25 # 4-20, Centro",
    bio: "Administramos apartamentos, casas y locales en Quibdó con acompañamiento en visitas y contratos.",
    city: "Quibdó",
    neighborhood: "Centro",
    verified: true,
  },
  {
    name: "María Córdoba",
    email: `propietario2${DEMO_DOMAIN}`,
    password: "Propietario1234",
    phone: "+57 302 222 2222",
    role: "USER",
    accountType: "PERSON",
    intent: "LIST",
    bio: "Propietaria de viviendas familiares en Quibdó. Atiendo visitas los fines de semana.",
    city: "Quibdó",
    neighborhood: "Kennedy",
  },
  {
    name: "Carlos Rentería",
    email: `interesado${DEMO_DOMAIN}`,
    password: "Interesado1234",
    phone: "+57 303 333 3333",
    role: "USER",
    accountType: "PERSON",
    intent: "RENT",
    bio: "Busco apartamento para mi familia cerca del centro de Quibdó.",
    city: "Quibdó",
    neighborhood: "La Yesquita",
  },
  {
    name: "Agencia Nueva Quibdó",
    email: `agencia${DEMO_DOMAIN}`,
    password: "Agencia1234",
    phone: "+57 304 444 4444",
    role: "USER",
    accountType: "AGENCY",
    intent: "LIST",
    legalName: "Agencia Nueva Quibdó S.A.S.",
    nit: "901987654-3",
    companyAddress: "Avenida 3 # 20-15, Centro",
    bio: "Agencia inmobiliaria en proceso de verificación. Gestionamos viviendas en el norte de la ciudad.",
    city: "Quibdó",
    neighborhood: "Zona Norte",
  },
  {
    name: "Andrés Mosquera",
    email: `suspendido${DEMO_DOMAIN}`,
    password: "Suspendido1234",
    phone: "+57 305 555 5555",
    role: "USER",
    accountType: "PERSON",
    intent: "BOTH",
    bio: "Cuenta usada para probar el flujo de suspensión.",
    city: "Quibdó",
    neighborhood: "Cristo Rey",
    status: "SUSPENDED",
    statusReason:
      "Se recibieron varios reportes por suplantación de identidad. La cuenta queda bloqueada mientras se revisa el caso.",
  },
];

type DemoProperty = {
  title: string;
  description: string;
  type: "APARTMENT" | "HOUSE" | "ROOM" | "STUDIO" | "COMMERCIAL" | "LOT";
  price: number;
  bedrooms: number;
  bathrooms: number;
  parkingSpaces: number;
  areaM2: number;
  neighborhood: string;
  addressLine: string;
  photos: readonly string[];
  availability?: "AVAILABLE" | "RENTED" | "PAUSED";
  moderationStatus?:
    "DRAFT" | "PENDING_REVIEW" | "APPROVED" | "REJECTED" | "ARCHIVED";
};

const propertiesByOwner: Record<string, DemoProperty[]> = {
  [`propietario1${DEMO_DOMAIN}`]: [
    {
      title: "Apartamento moderno cerca al Malecón",
      description:
        "Apartamento de dos habitaciones con balcón, cocina integral y excelente ventilación. A pocos minutos del Malecón y del centro de Quibdó. Incluye administración.",
      type: "APARTMENT",
      price: 950000,
      bedrooms: 2,
      bathrooms: 2,
      parkingSpaces: 1,
      areaM2: 78,
      neighborhood: "La Yesquita",
      addressLine: "Calle 25 # 4-35, Apto 502",
      photos: DEMO_PROPERTY_PHOTOS.apartmentMalecon,
      moderationStatus: "APPROVED",
    },
    {
      title: "Casa familiar con patio en Barrio Kennedy",
      description:
        "Casa de tres habitaciones, patio amplio y zona de lavandería. Ideal para familias. Barrio tranquilo con acceso a transporte público.",
      type: "HOUSE",
      price: 1600000,
      bedrooms: 3,
      bathrooms: 2,
      parkingSpaces: 2,
      areaM2: 140,
      neighborhood: "Kennedy",
      addressLine: "Carrera 12 # 30-18",
      photos: DEMO_PROPERTY_PHOTOS.familyHouse,
      moderationStatus: "APPROVED",
    },
    {
      title: "Local comercial sobre vía principal",
      description:
        "Local de 60 m² con vitrina, baño y bodega. Ubicado sobre vía de alto flujo peatonal, apto para comercio o servicios.",
      type: "COMMERCIAL",
      price: 2200000,
      bedrooms: 0,
      bathrooms: 1,
      parkingSpaces: 0,
      areaM2: 60,
      neighborhood: "Centro",
      addressLine: "Calle 26 # 3-10",
      photos: DEMO_PROPERTY_PHOTOS.commercial,
      moderationStatus: "APPROVED",
    },
  ],
  [`propietario2${DEMO_DOMAIN}`]: [
    {
      title: "Apartaestudio amoblado para estudiante",
      description:
        "Apartaestudio amoblado con cocina, baño privado e internet incluido. Ambiente seguro, ideal para estudiantes o profesionales.",
      type: "STUDIO",
      price: 620000,
      bedrooms: 1,
      bathrooms: 1,
      parkingSpaces: 0,
      areaM2: 34,
      neighborhood: "César Conto",
      addressLine: "Carrera 5 # 27-40, Apto 201",
      photos: DEMO_PROPERTY_PHOTOS.studio,
      moderationStatus: "APPROVED",
    },
    {
      title: "Habitación independiente con baño privado",
      description:
        "Habitación amplia con entrada independiente, baño privado y closet. Servicios incluidos. Zona residencial cercana a la universidad.",
      type: "ROOM",
      price: 420000,
      bedrooms: 1,
      bathrooms: 1,
      parkingSpaces: 0,
      areaM2: 20,
      neighborhood: "Cristo Rey",
      addressLine: "Calle 28 # 7-22",
      photos: DEMO_PROPERTY_PHOTOS.room,
      moderationStatus: "PENDING_REVIEW",
    },
    {
      title: "Apartamento en arriendo, sector La Yesquita",
      description:
        "Apartamento de una habitación totalmente remodelado, con cocina nueva y buena iluminación natural. Recién publicado.",
      type: "APARTMENT",
      price: 780000,
      bedrooms: 1,
      bathrooms: 1,
      parkingSpaces: 1,
      areaM2: 52,
      neighborhood: "La Yesquita",
      addressLine: "Carrera 6 # 24-50",
      photos: DEMO_PROPERTY_PHOTOS.apartmentYesquita,
      moderationStatus: "APPROVED",
      availability: "RENTED",
    },
  ],
  [`agencia${DEMO_DOMAIN}`]: [
    {
      title: "Casa con patio en zona Norte",
      description:
        "Casa de dos habitaciones con patio, cocina independiente y espacio para un vehículo. Zona residencial tranquila con transporte cercano.",
      type: "HOUSE",
      price: 1350000,
      bedrooms: 2,
      bathrooms: 2,
      parkingSpaces: 1,
      areaM2: 96,
      neighborhood: "Zona Norte",
      addressLine: "Carrera 9 # 42-16",
      photos: DEMO_PROPERTY_PHOTOS.familyHouse,
      moderationStatus: "PENDING_REVIEW",
    },
  ],
};

/**
 * Catálogo de vitrina para revisar densidad, paginación y tarjetas con una
 * oferta parecida a la real. Se reparte entre las dos cuentas propietarias
 * del seed y rota las fotos disponibles para variar las portadas.
 */
type ShowcaseListing = Pick<
  DemoProperty,
  | "title"
  | "type"
  | "price"
  | "bedrooms"
  | "bathrooms"
  | "parkingSpaces"
  | "areaM2"
  | "neighborhood"
>;

const showcaseListings: ShowcaseListing[] = [
  {
    title: "Apartamento con balcón en La Yesquita",
    type: "APARTMENT",
    price: 1150000,
    bedrooms: 2,
    bathrooms: 2,
    parkingSpaces: 1,
    areaM2: 76,
    neighborhood: "La Yesquita",
  },
  {
    title: "Casa de dos pisos en Kennedy",
    type: "HOUSE",
    price: 1750000,
    bedrooms: 3,
    bathrooms: 2,
    parkingSpaces: 1,
    areaM2: 130,
    neighborhood: "Kennedy",
  },
  {
    title: "Apartaestudio cerca de la universidad",
    type: "STUDIO",
    price: 680000,
    bedrooms: 1,
    bathrooms: 1,
    parkingSpaces: 0,
    areaM2: 38,
    neighborhood: "César Conto",
  },
  {
    title: "Habitación amoblada en Cristo Rey",
    type: "ROOM",
    price: 450000,
    bedrooms: 1,
    bathrooms: 1,
    parkingSpaces: 0,
    areaM2: 22,
    neighborhood: "Cristo Rey",
  },
  {
    title: "Apartamento familiar en Zona Norte",
    type: "APARTMENT",
    price: 1320000,
    bedrooms: 3,
    bathrooms: 2,
    parkingSpaces: 1,
    areaM2: 92,
    neighborhood: "Zona Norte",
  },
  {
    title: "Local esquinero en el Centro",
    type: "COMMERCIAL",
    price: 1850000,
    bedrooms: 0,
    bathrooms: 1,
    parkingSpaces: 0,
    areaM2: 55,
    neighborhood: "Centro",
  },
  {
    title: "Casa con patio en Cabí",
    type: "HOUSE",
    price: 1450000,
    bedrooms: 2,
    bathrooms: 2,
    parkingSpaces: 1,
    areaM2: 105,
    neighborhood: "Cabí",
  },
  {
    title: "Apartamento remodelado en El Jardín",
    type: "APARTMENT",
    price: 980000,
    bedrooms: 2,
    bathrooms: 1,
    parkingSpaces: 1,
    areaM2: 68,
    neighborhood: "El Jardín",
  },
  {
    title: "Apartaestudio amoblado en La Libertad",
    type: "STUDIO",
    price: 720000,
    bedrooms: 1,
    bathrooms: 1,
    parkingSpaces: 0,
    areaM2: 40,
    neighborhood: "La Libertad",
  },
  {
    title: "Casa amplia en Las Américas",
    type: "HOUSE",
    price: 2400000,
    bedrooms: 4,
    bathrooms: 3,
    parkingSpaces: 2,
    areaM2: 170,
    neighborhood: "Las Américas",
  },
  {
    title: "Apartamento con vista al río en Médano",
    type: "APARTMENT",
    price: 1650000,
    bedrooms: 3,
    bathrooms: 2,
    parkingSpaces: 1,
    areaM2: 98,
    neighborhood: "Médano",
  },
  {
    title: "Habitación con baño en San Francisco",
    type: "ROOM",
    price: 400000,
    bedrooms: 1,
    bathrooms: 1,
    parkingSpaces: 0,
    areaM2: 20,
    neighborhood: "San Francisco",
  },
  {
    title: "Local para cafetería en La Yesquita",
    type: "COMMERCIAL",
    price: 2300000,
    bedrooms: 0,
    bathrooms: 1,
    parkingSpaces: 0,
    areaM2: 70,
    neighborhood: "La Yesquita",
  },
  {
    title: "Apartamento nuevo en Santa Ana",
    type: "APARTMENT",
    price: 1250000,
    bedrooms: 2,
    bathrooms: 2,
    parkingSpaces: 1,
    areaM2: 80,
    neighborhood: "Santa Ana",
  },
  {
    title: "Casa familiar en Villa Nueva",
    type: "HOUSE",
    price: 1550000,
    bedrooms: 3,
    bathrooms: 2,
    parkingSpaces: 1,
    areaM2: 120,
    neighborhood: "Villa Nueva",
  },
  {
    title: "Apartaestudio económico en El Poblado",
    type: "STUDIO",
    price: 590000,
    bedrooms: 1,
    bathrooms: 1,
    parkingSpaces: 0,
    areaM2: 32,
    neighborhood: "El Poblado",
  },
  {
    title: "Apartamento con estudio en el Centro",
    type: "APARTMENT",
    price: 1450000,
    bedrooms: 2,
    bathrooms: 2,
    parkingSpaces: 1,
    areaM2: 85,
    neighborhood: "Centro",
  },
  {
    title: "Casa con terraza en Miraflores",
    type: "HOUSE",
    price: 1950000,
    bedrooms: 3,
    bathrooms: 2,
    parkingSpaces: 2,
    areaM2: 140,
    neighborhood: "Miraflores",
  },
  {
    title: "Habitación independiente en Kennedy",
    type: "ROOM",
    price: 480000,
    bedrooms: 1,
    bathrooms: 1,
    parkingSpaces: 0,
    areaM2: 24,
    neighborhood: "Kennedy",
  },
  {
    title: "Local con bodega en Zona Norte",
    type: "COMMERCIAL",
    price: 1650000,
    bedrooms: 0,
    bathrooms: 1,
    parkingSpaces: 1,
    areaM2: 64,
    neighborhood: "Zona Norte",
  },
  {
    title: "Apartamento familiar en La Esperanza",
    type: "APARTMENT",
    price: 1080000,
    bedrooms: 2,
    bathrooms: 2,
    parkingSpaces: 1,
    areaM2: 72,
    neighborhood: "La Esperanza",
  },
  {
    title: "Casa de una planta en Claret",
    type: "HOUSE",
    price: 1280000,
    bedrooms: 2,
    bathrooms: 1,
    parkingSpaces: 1,
    areaM2: 90,
    neighborhood: "Claret",
  },
  {
    title: "Apartaestudio con balcón en Médano",
    type: "STUDIO",
    price: 760000,
    bedrooms: 1,
    bathrooms: 1,
    parkingSpaces: 0,
    areaM2: 36,
    neighborhood: "Médano",
  },
  {
    title: "Apartamento tipo loft en el Centro",
    type: "APARTMENT",
    price: 1390000,
    bedrooms: 1,
    bathrooms: 2,
    parkingSpaces: 0,
    areaM2: 58,
    neighborhood: "Centro",
  },
  {
    title: "Casa con jardín en Rincón",
    type: "HOUSE",
    price: 2100000,
    bedrooms: 3,
    bathrooms: 3,
    parkingSpaces: 2,
    areaM2: 155,
    neighborhood: "Rincón",
  },
  {
    title: "Habitación para estudiante en César Conto",
    type: "ROOM",
    price: 390000,
    bedrooms: 1,
    bathrooms: 1,
    parkingSpaces: 0,
    areaM2: 18,
    neighborhood: "César Conto",
  },
];

const photo = {
  livingPlants: DEMO_PROPERTY_PHOTOS.apartmentMalecon[0],
  diningRed: DEMO_PROPERTY_PHOTOS.apartmentMalecon[1],
  livingBright: DEMO_PROPERTY_PHOTOS.apartmentYesquita[1],
  kitchen: DEMO_PROPERTY_PHOTOS.apartmentYesquita[0],
  poolHouse: DEMO_PROPERTY_PHOTOS.familyHouse[0],
  darkHouse: DEMO_PROPERTY_PHOTOS.familyHouse[1],
  livingWood: DEMO_PROPERTY_PHOTOS.familyHouse[2],
  shop: DEMO_PROPERTY_PHOTOS.commercial[0],
  corridor: DEMO_PROPERTY_PHOTOS.commercial[1],
  bedroom: DEMO_PROPERTY_PHOTOS.studio[0],
  yellowRoom: DEMO_PROPERTY_PHOTOS.studio[1],
  modernHouse: DEMO_PROPERTY_PHOTOS.room[0],
  blueLiving: DEMO_PROPERTY_PHOTOS.room[1],
} as const;

/**
 * Portadas asignadas una por publicación para que ninguna página del catálogo
 * repita fotografía. Siguen el orden en que el listado agrupa las viviendas:
 * la primera página mezcla las cinco del seed con las ocho primeras de
 * `propietario1`; la segunda, el resto de `propietario1` y las seis primeras de
 * `propietario2`; la tercera, las siete restantes.
 */
const showcaseCovers: readonly string[] = [
  photo.livingBright, //  0 · p1
  photo.poolHouse, //     1 · p2
  photo.yellowRoom, //    2 · p1
  photo.diningRed, //     3 · p2
  photo.blueLiving, //    4 · p1
  photo.shop, //          5 · p2
  photo.darkHouse, //     6 · p1
  photo.livingBright, //  7 · p2
  photo.diningRed, //     8 · p1
  photo.modernHouse, //   9 · p2
  photo.livingWood, //   10 · p1
  photo.blueLiving, //   11 · p2
  photo.corridor, //     12 · p1
  photo.livingPlants, // 13 · p3
  photo.modernHouse, //  14 · p1
  photo.kitchen, //      15 · p3
  photo.livingWood, //   16 · p2
  photo.darkHouse, //    17 · p3
  photo.yellowRoom, //   18 · p2
  photo.corridor, //     19 · p3
  photo.livingPlants, // 20 · p2
  photo.poolHouse, //    21 · p3
  photo.kitchen, //      22 · p2
  photo.livingBright, // 23 · p3
  photo.darkHouse, //    24 · p2
  photo.bedroom, //      25 · p3
];

/** Fotos de apoyo de cada tipo para completar la galería de la publicación. */
const showcaseGallery: Record<DemoProperty["type"], readonly string[]> = {
  APARTMENT: [
    photo.livingPlants,
    photo.blueLiving,
    photo.kitchen,
    photo.livingWood,
    photo.diningRed,
    photo.yellowRoom,
  ],
  HOUSE: [
    photo.livingWood,
    photo.diningRed,
    photo.livingBright,
    photo.blueLiving,
    photo.livingPlants,
  ],
  STUDIO: [
    photo.yellowRoom,
    photo.diningRed,
    photo.kitchen,
    photo.livingPlants,
  ],
  ROOM: [photo.bedroom, photo.yellowRoom, photo.blueLiving, photo.kitchen],
  COMMERCIAL: [photo.shop, photo.corridor, photo.livingWood],
  LOT: [photo.darkHouse],
};

function showcaseDescription(item: ShowcaseListing) {
  const rooms =
    item.bedrooms === 1 ? "una habitación" : `${item.bedrooms} habitaciones`;
  switch (item.type) {
    case "HOUSE":
      return `Casa de ${rooms} con patio y espacio de parqueo en ${item.neighborhood}. Zona residencial con transporte público cercano.`;
    case "STUDIO":
      return `Apartaestudio amoblado de ${item.areaM2} m² en ${item.neighborhood}, con cocina, baño privado y servicios incluidos.`;
    case "ROOM":
      return `Habitación de ${item.areaM2} m² con baño privado en ${item.neighborhood}, entrada independiente y servicios incluidos.`;
    case "COMMERCIAL":
      return `Local comercial de ${item.areaM2} m² en ${item.neighborhood}, con vitrina y baño. Apto para comercio o servicios.`;
    case "LOT":
      return `Lote de ${item.areaM2} m² en ${item.neighborhood}, con acceso vial y servicios disponibles.`;
    default:
      return `Apartamento de ${rooms} en ${item.neighborhood}, con cocina integral, buena iluminación natural y acceso a transporte público.`;
  }
}

const showcaseProperties: DemoProperty[] = showcaseListings.map(
  (item, index) => {
    const cover = showcaseCovers[index]!;
    const extras = showcaseGallery[item.type].filter((url) => url !== cover);
    return {
      ...item,
      description: showcaseDescription(item),
      addressLine: `Calle ${10 + (index % 35)} # ${2 + (index % 12)}-${10 + ((index * 7) % 80)}`,
      photos: [cover, ...extras.slice(0, 2)],
      moderationStatus: "APPROVED",
    };
  },
);

showcaseProperties.forEach((property, index) => {
  const owner =
    index % 2 === 0
      ? `propietario1${DEMO_DOMAIN}`
      : `propietario2${DEMO_DOMAIN}`;
  propertiesByOwner[owner]!.push(property);
});

async function seedUser(user: DemoUser) {
  await auth.api.signUpEmail({
    body: {
      name: user.name,
      email: user.email,
      password: user.password,
      phone: user.phone,
    },
  });
  await prisma.user.update({
    where: { email: user.email },
    data: {
      role: user.role,
      emailVerified: true,
      accountType: user.accountType,
      intent: user.intent,
      legalName: user.legalName ?? null,
      nit: user.nit ?? null,
      companyAddress: user.companyAddress ?? null,
      bio: user.bio ?? null,
      city: user.city ?? "Quibdó",
      neighborhood: user.neighborhood ?? null,
      verifiedAt: user.verified ? at(-45) : null,
      status: user.status ?? "ACTIVE",
      statusReason: user.statusReason ?? null,
      termsAcceptedAt: at(-90),
    },
  });
}

/**
 * Referencias aproximadas de los barrios del seed. El pin es una guía del
 * sector: la dirección exacta sigue viviendo en `addressLine`, que no se
 * publica.
 */
const neighborhoodPoints: Record<string, [number, number]> = {
  Centro: [5.6947, -76.6581],
  Kennedy: [5.7065, -76.6528],
  Cabí: [5.6889, -76.661],
  "Villa Nueva": [5.7002, -76.654],
  Rincón: [5.693, -76.665],
  "La Yesquita": [5.6975, -76.6605],
  "César Conto": [5.702, -76.656],
  "La Libertad": [5.6905, -76.6555],
  "El Poblado": [5.686, -76.664],
  "Cristo Rey": [5.6955, -76.6645],
  "El Jardín": [5.699, -76.662],
  "Las Américas": [5.7045, -76.66],
  Miraflores: [5.708, -76.657],
  "Zona Norte": [5.711, -76.653],
  "San Francisco": [5.696, -76.6628],
  "Santa Ana": [5.6985, -76.657],
  "La Esperanza": [5.7015, -76.6505],
  Médano: [5.6895, -76.657],
  Claret: [5.6965, -76.6635],
};

/** Pin determinista dentro del barrio para que las viviendas no se solapen. */
function demoPoint(neighborhood: string, index: number) {
  const [lat, lng] = neighborhoodPoints[neighborhood] ?? [5.6947, -76.6581];
  return {
    latitude: Number((lat + ((index % 5) - 2) * 0.0011).toFixed(6)),
    longitude: Number((lng + ((index % 7) - 3) * 0.0013).toFixed(6)),
  };
}

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("El seed no puede ejecutarse en producción.");
  }

  console.log("Limpiando datos de demostración…");
  const existing = await prisma.user.findMany({
    where: { email: { endsWith: DEMO_DOMAIN } },
    select: { id: true },
  });
  if (existing.length > 0) {
    const ids = existing.map((row) => row.id);
    const properties = await prisma.property.findMany({
      where: { ownerId: { in: ids } },
      select: { id: true },
    });
    const propertyIds = properties.map((row) => row.id);
    const reports = await prisma.report.findMany({
      where: {
        OR: [
          { reporterId: { in: ids } },
          { targetId: { in: [...ids, ...propertyIds] } },
        ],
      },
      select: { id: true },
    });
    const reportIds = reports.map((row) => row.id);
    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { actorId: { in: ids } },
          { entityId: { in: [...ids, ...propertyIds, ...reportIds] } },
        ],
      },
    });
    await prisma.property.deleteMany({ where: { ownerId: { in: ids } } });
    await prisma.user.deleteMany({ where: { id: { in: ids } } });
  }

  console.log("Creando usuarios de demostración…");
  for (const user of users) {
    await seedUser(user);
  }

  console.log("Creando inmuebles de demostración…");
  for (const [email, list] of Object.entries(propertiesByOwner)) {
    const owner = await prisma.user.findUniqueOrThrow({ where: { email } });
    for (const [index, item] of list.entries()) {
      const point = demoPoint(item.neighborhood, index);
      await prisma.property.create({
        data: {
          ownerId: owner.id,
          title: item.title,
          description: item.description,
          type: item.type,
          price: item.price,
          bedrooms: item.bedrooms,
          bathrooms: item.bathrooms,
          parkingSpaces: item.parkingSpaces,
          areaM2: item.areaM2,
          city: "Quibdó",
          neighborhood: item.neighborhood,
          addressLine: item.addressLine,
          latitude: point.latitude,
          longitude: point.longitude,
          moderationStatus: item.moderationStatus ?? "APPROVED",
          availability: item.availability ?? "AVAILABLE",
          publishedAt: item.moderationStatus === "APPROVED" ? at(-20) : null,
          // Vistas de demostración deterministas: el contador real se
          // incrementa al abrir la ficha y necesita partir de datos visibles.
          viewsCount: 12 + ((index * 41 + item.title.length * 7) % 260),
          media: {
            create: item.photos.map((url, index) => ({
              type: "IMAGE" as const,
              url,
              altText: `${item.title}, fotografía ${index + 1}`,
              position: index,
              isCover: index === 0,
            })),
          },
        },
      });
    }
  }

  const demoUsers = await prisma.user.findMany({
    where: { email: { endsWith: DEMO_DOMAIN } },
    select: { id: true, name: true, email: true },
  });
  const userByEmail = new Map(demoUsers.map((user) => [user.email, user]));
  const admin = userByEmail.get(`admin${DEMO_DOMAIN}`)!;
  const owner1 = userByEmail.get(`propietario1${DEMO_DOMAIN}`)!;
  const owner2 = userByEmail.get(`propietario2${DEMO_DOMAIN}`)!;
  const interested = userByEmail.get(`interesado${DEMO_DOMAIN}`)!;
  const suspended = userByEmail.get(`suspendido${DEMO_DOMAIN}`)!;

  const properties = await prisma.property.findMany({
    where: { ownerId: { in: demoUsers.map((user) => user.id) } },
    select: { id: true, title: true, ownerId: true },
  });
  const propertyByTitle = new Map(
    properties.map((property) => [property.title, property]),
  );
  const apartment = propertyByTitle.get(
    "Apartamento moderno cerca al Malecón",
  )!;
  const house = propertyByTitle.get(
    "Casa familiar con patio en Barrio Kennedy",
  )!;
  const studio = propertyByTitle.get("Apartaestudio amoblado para estudiante")!;
  const room = propertyByTitle.get(
    "Habitación independiente con baño privado",
  )!;
  const rented = propertyByTitle.get(
    "Apartamento en arriendo, sector La Yesquita",
  )!;

  console.log("Creando conversaciones y mensajes…");
  await prisma.conversation.create({
    data: {
      propertyId: apartment.id,
      updatedAt: at(0, -3),
      participants: {
        create: [
          { userId: interested.id, lastReadAt: at(-2) },
          { userId: owner1.id, lastReadAt: at(0, -4) },
        ],
      },
      messages: {
        create: [
          {
            senderId: interested.id,
            body: "Hola, ¿el apartamento sigue disponible?",
            createdAt: at(-2),
          },
          {
            senderId: owner1.id,
            body: "Buenas tardes, sí. ¿Para qué fecha lo necesitas?",
            createdAt: at(-2, 1),
          },
          {
            senderId: interested.id,
            body: "Para el próximo mes. ¿Podría visitarlo el sábado?",
            createdAt: at(-1),
          },
          {
            senderId: owner1.id,
            body: "Claro, te espero a las 10:00 a. m. Te envío la dirección por aquí.",
            createdAt: at(0, -3),
          },
        ],
      },
    },
  });

  await prisma.conversation.create({
    data: {
      propertyId: studio.id,
      updatedAt: at(-1, -2),
      participants: {
        create: [
          { userId: interested.id, lastReadAt: at(-1, -4) },
          { userId: owner2.id, lastReadAt: at(-1, -1) },
        ],
      },
      messages: {
        create: [
          {
            senderId: interested.id,
            body: "Buenas, quisiera saber si el apartaestudio incluye servicios.",
            createdAt: at(-1, -6),
          },
          {
            senderId: owner2.id,
            body: "Hola. Incluye agua e internet. La luz se paga aparte.",
            createdAt: at(-1, -4),
          },
        ],
      },
    },
  });

  console.log("Creando favoritos…");
  await prisma.favorite.createMany({
    data: [apartment.id, house.id, studio.id].map((propertyId) => ({
      userId: interested.id,
      propertyId,
    })),
  });

  console.log("Creando visitas…");
  await prisma.visit.createMany({
    data: [
      {
        propertyId: apartment.id,
        requesterId: interested.id,
        hostId: owner1.id,
        status: "REQUESTED",
        scheduledAt: at(3, 10),
        notes:
          "Me interesa conocer el apartamento con mi pareja. ¿Es posible el sábado en la mañana?",
        createdAt: at(-1),
      },
      {
        propertyId: house.id,
        requesterId: interested.id,
        hostId: owner1.id,
        status: "ACCEPTED",
        scheduledAt: at(2, 15),
        notes: "Confirmada para revisar el patio y el área de lavandería.",
        createdAt: at(-4),
      },
      {
        propertyId: studio.id,
        requesterId: interested.id,
        hostId: owner2.id,
        status: "COMPLETED",
        scheduledAt: at(-10, 9),
        notes: "Visita realizada. El apartaestudio estaba en buen estado.",
        createdAt: at(-12),
      },
      {
        propertyId: room.id,
        requesterId: interested.id,
        hostId: owner2.id,
        status: "REJECTED",
        scheduledAt: at(-5, 16),
        notes: "La habitación ya había sido reservada.",
        createdAt: at(-6),
      },
    ],
  });

  console.log("Creando arrendamiento y contrato…");
  await prisma.lease.create({
    data: {
      propertyId: rented.id,
      tenantId: interested.id,
      ownerId: owner2.id,
      monthlyRent: 780000,
      startDate: at(-60),
      endDate: at(305),
      status: "ACTIVE",
      contract: {
        create: {
          status: "SIGNED",
        },
      },
    },
  });

  console.log("Creando reportes…");
  await prisma.report.create({
    data: {
      reporterId: interested.id,
      targetType: "PROPERTY",
      targetId: room.id,
      reason: "Información engañosa",
      details:
        "Las fotografías no coinciden con la habitación que se mostró en la visita.",
      status: "OPEN",
      createdAt: at(-2),
    },
  });
  const identityReport = await prisma.report.create({
    data: {
      reporterId: interested.id,
      targetType: "USER",
      targetId: owner2.id,
      reason: "Suplantación de identidad",
      details:
        "La persona pidió un depósito por fuera de la plataforma antes de la visita.",
      status: "REVIEWING",
      createdAt: at(-4),
    },
  });

  console.log("Creando notificaciones…");
  await prisma.notification.createMany({
    data: [
      {
        userId: owner1.id,
        type: "MESSAGE",
        title: "Nuevo mensaje",
        body: "Carlos Rentería respondió sobre Apartamento moderno cerca al Malecón.",
        link: "/panel/mensajes",
        createdAt: at(0, -3),
      },
      {
        userId: owner1.id,
        type: "VISIT",
        title: "Nueva solicitud de visita",
        body: "Carlos Rentería quiere visitar Apartamento moderno cerca al Malecón.",
        link: "/panel/visitas",
        createdAt: at(-1),
      },
      {
        userId: interested.id,
        type: "VISIT",
        title: "Visita confirmada",
        body: "La visita a Casa familiar con patio en Barrio Kennedy fue aceptada.",
        link: "/panel/visitas",
        readAt: at(-3),
        createdAt: at(-4),
      },
      {
        userId: interested.id,
        type: "SYSTEM",
        title: "Contrato disponible",
        body: "El contrato de arrendamiento de tu vivienda ya está registrado.",
        link: "/panel/arrendamientos",
        createdAt: at(-2),
      },
      {
        userId: owner2.id,
        type: "MESSAGE",
        title: "Nuevo mensaje",
        body: "Carlos Rentería preguntó por el apartaestudio.",
        link: "/panel/mensajes",
        createdAt: at(-1, -6),
      },
    ],
  });

  console.log("Creando historial de auditoría…");
  await prisma.auditLog.createMany({
    data: [
      {
        actorId: admin.id,
        action: "USER_REGISTERED",
        entity: "User",
        entityId: interested.id,
        metadata: { accountType: "PERSON", intent: "RENT" },
        createdAt: at(-90),
      },
      {
        actorId: admin.id,
        action: "user.verified",
        entity: "User",
        entityId: owner1.id,
        metadata: { note: "Datos comerciales de la inmobiliaria confirmados." },
        createdAt: at(-45),
      },
      {
        actorId: admin.id,
        action: "user.suspended",
        entity: "User",
        entityId: suspended.id,
        metadata: {
          note: "Reportes reiterados por suplantación de identidad. Revisión en curso.",
        },
        createdAt: at(-7),
      },
      {
        actorId: admin.id,
        action: "property.approved",
        entity: "Property",
        entityId: apartment.id,
        metadata: { note: "Fotografías y datos verificados." },
        createdAt: at(-20),
      },
      {
        actorId: admin.id,
        action: "report.reviewing",
        entity: "Report",
        entityId: identityReport.id,
        metadata: {
          note: "Se solicitó contexto adicional a la persona reportada.",
        },
        createdAt: at(-3),
      },
    ],
  });

  // Las sesiones creadas por el alta automática no se usan en la demo.
  await prisma.session.deleteMany({
    where: { userId: { in: demoUsers.map((user) => user.id) } },
  });

  console.log("Seed completado.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
