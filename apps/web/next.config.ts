import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  devIndicators: false,
  experimental: {
    // Las fotos se comprimen en el navegador y viajan como data URLs.
    serverActions: { bodySizeLimit: "12mb" },
  },
  images: {
    // Las fotografías de los inmuebles las aportan los anunciantes como URL
    // externas; se permiten hosts https arbitrarios.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  async headers() {
    return [
      {
        // El navegador debe revalidar el worker para recibir actualizaciones.
        source: "/sw.js",
        headers: [{ key: "Cache-Control", value: "no-cache" }],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
