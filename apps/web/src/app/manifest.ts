import type { MetadataRoute } from "next";

import { siteDescription, siteName } from "@/lib/site";

const icon = "/brand/logo-face-tile-192.png";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: siteName,
    short_name: "Mi Hogar",
    description: siteDescription,
    lang: "es-CO",
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#faf9f6",
    theme_color: "#32634d",
    categories: ["housing", "lifestyle"],
    prefer_related_applications: false,
    launch_handler: { client_mode: "navigate-existing" },
    icons: [
      {
        src: "/brand/logo-face-tile-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/brand/logo-face-tile-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/brand/logo-face-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Explorar viviendas",
        short_name: "Explorar",
        description: "Busca viviendas en arriendo por barrio y presupuesto.",
        url: "/inmuebles",
        icons: [{ src: icon, sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Publicar vivienda",
        short_name: "Publicar",
        description: "Crea una publicación desde tu panel.",
        url: "/panel/inmuebles/nuevo",
        icons: [{ src: icon, sizes: "192x192", type: "image/png" }],
      },
    ],
  };
}
