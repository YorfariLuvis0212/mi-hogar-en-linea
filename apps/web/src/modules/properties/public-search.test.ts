import { propertySearchTerms } from "./search-terms";
import { describe, expect, it } from "vitest";
import {
  appliedPropertyFilters,
  readFilters,
  pageLink,
  propertyPath,
} from "./public-search";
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
  it("aplica presupuestos con los dos decimales que envía el formulario", () => {
    expect(
      readFilters({ precioMin: "620000.50", precioMax: "950000.00" }),
    ).toMatchObject({ minPrice: 620000.5, maxPrice: 950000 });
    expect(readFilters({ precioMax: "950000.005" }).maxPrice).toBeUndefined();
  });
  it("permite retirar un filtro conservando los demás y el orden", () => {
    const [query, price] = appliedPropertyFilters({
      q: "Yesquita",
      precioMax: "950000.50",
      orden: "menor-precio",
      pagina: "3",
    });
    expect(query.href).toBe(
      "/inmuebles?precioMax=950000.50&orden=menor-precio",
    );
    expect(price.label).toMatch(/950\.000,50/);
    expect(
      appliedPropertyFilters({
        orden: "menor-precio",
        habitaciones: "0",
        precioMax: "x",
      }),
    ).toEqual([]);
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

describe("búsqueda de viviendas", () => {
  it("normaliza las tildes y conserva los términos únicos sin símbolos", () => {
    expect(propertySearchTerms("  Sí, JARDÍN · Quibdó; sí 3 ")).toEqual([
      "si",
      "jardin",
      "quibdo",
      "3",
    ]);
    expect(propertySearchTerms(" - % * ")).toEqual([]);
  });

  it("limita el texto y permite ordenar coincidencias por fecha", () => {
    expect(propertySearchTerms("x".repeat(120))[0]).toHaveLength(100);
    expect(readFilters({ q: "yesquita", orden: "recientes" }).sort).toBe(
      "recientes",
    );
  });
});
