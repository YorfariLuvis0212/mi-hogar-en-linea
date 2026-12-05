/**
 * Datos de identidad del sitio compartidos por metadatos, sitemap, robots y
 * datos estructurados. La URL base siempre viene del entorno para no publicar
 * enlaces de desarrollo.
 */
const fallbackUrl = "http://localhost:3000";

export const siteUrl = (
  process.env.NEXT_PUBLIC_APP_URL || fallbackUrl
).replace(/\/+$/, "");

export const siteName = "Mi Hogar en Línea";

export const siteDescription =
  "Marketplace inmobiliario para arrendar casa, apartamento o habitación en Quibdó y el Chocó. Publica, explora y contacta de forma segura.";

export function absoluteUrl(path = "/") {
  return new URL(path, siteUrl + "/").toString();
}
