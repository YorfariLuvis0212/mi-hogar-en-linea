import { describe, expect, it } from "vitest";
import { readFilters, pageLink, propertyPath } from "./public-search";
describe("búsqueda pública", () => {
  it("interpreta un enlace público compartido", () => {
    expect(
      readFilters({
        sector: "la-yesquita",
        tipo: "apartamento",
        precioMax: "1500000",
        habitaciones: "3",
      }),
    ).toMatchObject({
      neighborhood: "la yesquita",
      type: "APARTMENT",
      maxPrice: 1500000,
      bedrooms: 3,
    });
  });
  it("conserva filtros al paginar", () => {
    expect(
      pageLink({ banos: "2", caracteristica: "parqueadero", pagina: "9" }, 2),
    ).toBe("/inmuebles?banos=2&caracteristica=parqueadero&pagina=2");
  });
  it("ignora números inválidos y genera rutas estables", () => {
    expect(readFilters({ precioMin: "-50", pagina: "x" })).toMatchObject({
      minPrice: undefined,
      page: 1,
    });
    expect(propertyPath({ id: "123", title: "Ático en Quibdó" })).toBe(
      "/inmuebles/atico-en-quibdo--123",
    );
  });
});
