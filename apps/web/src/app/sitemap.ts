import type { MetadataRoute } from "next";

import { prisma } from "@mh/database";

import { absoluteUrl } from "@/lib/site";
import { propertyPath } from "@/modules/properties/public-search";
import { PUBLIC_WHERE } from "@/modules/properties/service";

// El catálogo cambia con las publicaciones; se regenera cada hora.
export const revalidate = 3600;

const pages: MetadataRoute.Sitemap = [
  { url: absoluteUrl("/"), changeFrequency: "daily", priority: 1 },
  { url: absoluteUrl("/inmuebles"), changeFrequency: "daily", priority: 0.9 },
  {
    url: absoluteUrl("/como-funciona"),
    changeFrequency: "monthly",
    priority: 0.7,
  },
  { url: absoluteUrl("/ayuda"), changeFrequency: "monthly", priority: 0.6 },
  {
    url: absoluteUrl("/sobre-nosotros"),
    changeFrequency: "monthly",
    priority: 0.5,
  },
  { url: absoluteUrl("/contacto"), changeFrequency: "monthly", priority: 0.5 },
  { url: absoluteUrl("/privacidad"), changeFrequency: "yearly", priority: 0.3 },
  { url: absoluteUrl("/terminos"), changeFrequency: "yearly", priority: 0.3 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const properties = await prisma.property
    .findMany({
      where: PUBLIC_WHERE,
      select: {
        id: true,
        title: true,
        updatedAt: true,
        media: {
          where: { type: "IMAGE" },
          orderBy: { position: "asc" },
          take: 1,
          select: { url: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    })
    .catch(() => []);

  return [
    ...pages,
    ...properties.map((property) => {
      const image = property.media[0]?.url;
      return {
        url: absoluteUrl(propertyPath(property)),
        lastModified: property.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
        images:
          image && /^https?:\/\//i.test(image) ? [image] : undefined,
      };
    }),
  ];
}
