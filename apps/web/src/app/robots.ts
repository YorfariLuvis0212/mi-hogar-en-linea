import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/panel",
        "/admin",
        "/api/",
        "/ingresar",
        "/iniciar-sesion",
        "/registro",
        "/registrarse",
        "/recuperar-contrasena",
        "/cuenta-suspendida",
        "/sin-acceso",
        "/offline",
      ],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl("/"),
  };
}
