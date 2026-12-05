import { DEMO_PHOTO_URLS } from "@/lib/demo-photos";

type MediaAttribution = {
  src: string;
  alt: string;
  source: string;
  author?: string;
  license: string;
  licenseUrl?: string;
};

const dataImage =
  /^data:image\/(?:jpeg|png|webp|avif);base64,[a-z0-9+/=]+$/i;
const maxDataUrlLength = 2_500_000;

/**
 * Recursos con autorización documentada. Las fotografías externas de los
 * anunciantes requieren revisión; las que sube la persona desde el formulario
 * llegan como data URLs comprimidas y se aceptan solo si son imágenes.
 */
const approved: ReadonlyMap<string, MediaAttribution> = new Map(
  DEMO_PHOTO_URLS.map((src) => [
    src,
    {
      src,
      alt: "Fotografía de la vivienda",
      source: "Unsplash",
      license: "Unsplash License",
      licenseUrl: "https://unsplash.com/license",
    },
  ]),
);

export function verifiedPhoto(url: string | null) {
  if (!url) return undefined;

  const local = approved.get(url);
  if (local) return local;

  if (url.length <= maxDataUrlLength && dataImage.test(url)) {
    return {
      src: url,
      alt: "Fotografía de la vivienda",
      source: "Anunciante",
      license: "Subida por el anunciante",
    };
  }

  return undefined;
}
