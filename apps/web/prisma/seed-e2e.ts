import "dotenv/config";

import { prisma } from "@mh/database";

import { auth } from "../src/lib/auth";
import { DEMO_PHOTO_URLS, DEMO_PROPERTY_PHOTOS } from "../src/lib/demo-photos";

/**
 * Datos de apoyo para la suite E2E contra el build de producción.
 * El catálogo real excluye a los anunciantes `@demo.mihogar.co`, así que las
 * pruebas necesitan un anunciante, una vivienda y un reporte que existan sin
 * depender de los datos de demostración.
 *
 * `--clean` elimina el fixture; sin argumentos lo recrea de forma idempotente.
 * No debe ejecutarse contra la base de datos de producción.
 */

const E2E_DOMAIN = "@e2e.mihogar.co";
const OWNER_EMAIL = "anunciante" + E2E_DOMAIN;
const AGENCY_EMAIL = "agencia" + E2E_DOMAIN;

async function removeFixture() {
  const existing = await prisma.user.findMany({
    where: { email: { endsWith: E2E_DOMAIN } },
    select: { id: true },
  });
  if (!existing.length) return;

  const ids = existing.map((row) => row.id);
  await prisma.property.deleteMany({ where: { ownerId: { in: ids } } });
  await prisma.user.deleteMany({ where: { id: { in: ids } } });
}

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("El fixture E2E no puede ejecutarse en producción.");
  }

  await removeFixture();
  if (process.argv.includes("--clean")) {
    console.log("Fixture E2E eliminado.");
    return;
  }

  await auth.api.signUpEmail({
    body: {
      name: "Anunciante de prueba",
      email: OWNER_EMAIL,
      password: "E2eOwner1234",
      phone: "+57 300 000 0001",
    },
  });
  const owner = await prisma.user.update({
    where: { email: OWNER_EMAIL },
    data: { role: "USER", emailVerified: true },
    select: { id: true },
  });

  // Cuenta de apoyo para las pruebas de administración: no inicia sesión y
  // solo existe para verificar la inmobiliaria y probar suspensión/reactivación.
  await auth.api.signUpEmail({
    body: {
      name: "Inmobiliaria de prueba E2E",
      email: AGENCY_EMAIL,
      password: "E2eAgency1234",
      phone: "+57 300 000 0002",
    },
  });
  const agency = await prisma.user.update({
    where: { email: AGENCY_EMAIL },
    data: {
      role: "USER",
      emailVerified: true,
      accountType: "AGENCY",
      intent: "LIST",
      legalName: "Inmobiliaria de Prueba S.A.S.",
      nit: "900123456-7",
      companyAddress: "Calle 26 # 5-40, oficina 201",
      bio: "Cuenta de apoyo para validar la verificación y el control de acceso desde administración.",
      city: "Quibdó",
      neighborhood: "Centro",
      termsAcceptedAt: new Date(),
    },
  });

  const property = await prisma.property.create({
    data: {
      ownerId: owner.id,
      title: "Apartamento de prueba en el Malecón",
      description:
        "Apartamento de dos habitaciones con balcón y cocina integral, a pocos minutos del Malecón. Publicación creada para las pruebas automatizadas del sitio.",
      type: "APARTMENT",
      price: 1250000,
      bedrooms: 2,
      bathrooms: 2,
      parkingSpaces: 1,
      areaM2: 82,
      city: "Quibdó",
      neighborhood: "Malecón",
      addressLine: "Calle 25 # 4-35, Apto 501",
      latitude: 5.6919,
      longitude: -76.6583,
      moderationStatus: "APPROVED",
      availability: "AVAILABLE",
      publishedAt: new Date(),
      media: {
        create: DEMO_PROPERTY_PHOTOS.apartmentMalecon.map((url, index) => ({
          type: "IMAGE" as const,
          url,
          altText: `Apartamento de prueba, fotografía ${index + 1}`,
          position: index,
          isCover: index === 0,
        })),
      },
    },
  });

  // Doce publicaciones antiguas más para que el perfil del anunciante supere la
  // página de 12 y la suite E2E cubra la paginación real del perfil.
  const extraNeighborhoods = [
    "Centro",
    "César Conto",
    "La Yesquita",
    "Zona Norte",
  ];
  const baseTime = Date.now();
  await Promise.all(
    Array.from({ length: 12 }, (_, index) => {
      const neighborhood =
        extraNeighborhoods[index % extraNeighborhoods.length]!;
      const title = `Apartamento de prueba en ${neighborhood} ${index + 1}`;
      const photo = DEMO_PHOTO_URLS[index % DEMO_PHOTO_URLS.length]!;
      return prisma.property.create({
        data: {
          ownerId: owner.id,
          title,
          description:
            "Publicación de apoyo para validar la paginación del perfil público del anunciante.",
          type: "APARTMENT",
          price: 900000 + index * 50000,
          bedrooms: 1 + (index % 3),
          bathrooms: 1,
          parkingSpaces: 0,
          areaM2: 45 + index * 3,
          city: "Quibdó",
          neighborhood,
          addressLine: `Calle ${10 + index} # ${5 + index}-20`,
          moderationStatus: "APPROVED",
          availability: "AVAILABLE",
          publishedAt: new Date(baseTime - (index + 1) * 60_000),
          media: {
            create: [
              {
                type: "IMAGE",
                url: photo,
                altText: `Fotografía de ${title}`,
                position: 0,
                isCover: true,
              },
            ],
          },
        },
      });
    }),
  );

  await prisma.report.create({
    data: {
      reporterId: agency.id,
      targetType: "PROPERTY",
      targetId: property.id,
      reason: "Reporte de prueba para moderación",
      details:
        "Reporte creado por la suite E2E para validar la revisión administrativa en modal.",
      status: "OPEN",
    },
  });

  console.log("Fixture E2E listo.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
