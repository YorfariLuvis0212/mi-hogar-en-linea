import type { Metadata } from "next";
export function publicMetadata(
  path: string,
  title: string,
  description: string,
  index = true,
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "es_CO",
      siteName: "Mi Hogar en Línea",
      url: path,
      title,
      description,
    },
    robots: { index, follow: true },
  };
}
