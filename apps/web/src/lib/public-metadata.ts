import type { Metadata } from "next";

import { siteName } from "@/lib/site";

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
      siteName,
      url: path,
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: {
      index,
      follow: true,
      "max-image-preview": "large",
    },
  };
}
