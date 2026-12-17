import { z } from "zod";

export const PROPERTY_TYPES = [
  "APARTMENT",
  "HOUSE",
  "ROOM",
  "STUDIO",
  "COMMERCIAL",
  "LOT",
] as const;

export type PropertyTypeValue = (typeof PROPERTY_TYPES)[number];

export const PROPERTY_TYPE_LABELS: Record<PropertyTypeValue, string> = {
  APARTMENT: "Apartamento",
  HOUSE: "Casa",
  ROOM: "Habitación",
  STUDIO: "Apartaestudio",
  COMMERCIAL: "Local comercial",
  LOT: "Lote",
};

export const AVAILABILITY_LABELS = {
  AVAILABLE: "Disponible",
  RENTED: "Arrendada",
  PAUSED: "Pausada",
} as const;

export const MODERATION_LABELS = {
  DRAFT: "Borrador",
  PENDING_REVIEW: "En revisión",
  APPROVED: "Aprobada",
  REJECTED: "Rechazada",
  ARCHIVED: "Archivada",
} as const;

/** Coordenada opcional: el formulario envía cadena vacía cuando no hay pin. */
const coordinate = (min: number, max: number, message: string) =>
  z.preprocess(
    (value) =>
      value === "" || value === null || value === undefined ? undefined : value,
    z.coerce.number().min(min, message).max(max, message).optional(),
  );

export const propertySchema = z
  .object({
    title: z.string().trim().min(6, "Mínimo 6 caracteres").max(120),
    description: z
      .string()
      .trim()
      .min(20, "Describe el inmueble (mínimo 20 caracteres)")
      .max(4000),
    type: z.enum(PROPERTY_TYPES),
    price: z.coerce
      .number()
      .positive("El precio debe ser mayor que cero")
      .max(1_000_000_000),
    bedrooms: z.coerce.number().int().min(0).max(30).default(0),
    bathrooms: z.coerce.number().int().min(0).max(30).default(0),
    parkingSpaces: z.coerce.number().int().min(0).max(30).default(0),
    areaM2: z.coerce.number().int().min(0).max(5000).optional(),
    city: z.string().trim().min(2).max(80).default("Quibdó"),
    neighborhood: z.string().trim().min(2, "Indica el barrio").max(80),
    addressLine: z.string().trim().max(160).optional().or(z.literal("")),
    latitude: coordinate(-90, 90, "La latitud debe estar entre -90 y 90"),
    longitude: coordinate(-180, 180, "La longitud debe estar entre -180 y 180"),
    imageUrls: z.string().optional(),
  })
  .refine((data) => (data.latitude == null) === (data.longitude == null), {
    message: "Marca la ubicación en el mapa con latitud y longitud",
    path: ["latitude"],
  });

export type PropertyInput = z.infer<typeof propertySchema>;

/**
 * Normaliza el campo de imágenes.
 *
 * Acepta una URL por línea o varias separadas por comas. Las líneas que son
 * data URLs se conservan completas: su coma inicial forma parte del recurso y
 * no debe usarse como separador.
 */
export function parseImageUrls(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(/\r?\n/)
    .flatMap((line) => {
      const value = line.trim();
      if (!value) return [];
      if (value.startsWith("data:")) return [value];
      return value.split(",");
    })
    .map((value) => value.trim())
    .filter((value) => value.length > 0)
    .slice(0, 20);
}
