import { describe, expect, it } from "vitest";
import { propertySchema } from "@mh/contracts";

const base = {
  title: "Apartamento en el centro",
  description:
    "Apartamento de dos habitaciones con cocina integral y balcón, cerca al transporte.",
  type: "APARTMENT",
  price: "1200000",
  bedrooms: "2",
  bathrooms: "1",
  parkingSpaces: "0",
  areaM2: "68",
  city: "Quibdó",
  neighborhood: "Centro",
  addressLine: "",
  imageUrls: "",
};

describe("propertySchema: ubicación en el mapa", () => {
  it("acepta un pin y lo convierte a número", () => {
    const parsed = propertySchema.safeParse({
      ...base,
      latitude: "5.6947",
      longitude: "-76.6581",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.latitude).toBeCloseTo(5.6947, 4);
      expect(parsed.data.longitude).toBeCloseTo(-76.6581, 4);
    }
  });

  it("publica sin mapa cuando los campos llegan vacíos", () => {
    const parsed = propertySchema.safeParse({
      ...base,
      latitude: "",
      longitude: "",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.latitude).toBeUndefined();
      expect(parsed.data.longitude).toBeUndefined();
    }
  });

  it("rechaza un pin con una sola coordenada", () => {
    const parsed = propertySchema.safeParse({
      ...base,
      latitude: "5.6947",
      longitude: "",
    });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues[0]?.path).toEqual(["latitude"]);
    }
  });

  it("rechaza coordenadas fuera de rango", () => {
    expect(
      propertySchema.safeParse({
        ...base,
        latitude: "91",
        longitude: "-76.6581",
      }).success,
    ).toBe(false);
    expect(
      propertySchema.safeParse({
        ...base,
        latitude: "5.6947",
        longitude: "-190",
      }).success,
    ).toBe(false);
  });
});
