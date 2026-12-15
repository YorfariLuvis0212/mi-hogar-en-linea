import { describe, expect, it } from "vitest";

import { foldText, highlightSegments } from "./highlight";

describe("foldText", () => {
  it("quita tildes y mayúsculas para comparar", () => {
    expect(foldText("Médano")).toBe("medano");
    expect(foldText("CÉSAR CONTO")).toBe("cesar conto");
    expect(foldText("La Yesquita")).toBe("la yesquita");
  });
});

describe("highlightSegments", () => {
  it("marca la palabra original aunque se escriba sin tilde", () => {
    expect(highlightSegments("Apartamento en Médano", "medano")).toEqual([
      { text: "Apartamento en ", match: false },
      { text: "Médano", match: true },
    ]);
  });

  it("marca varias palabras de la consulta y une coincidencias vecinas", () => {
    const segments = highlightSegments(
      "Casa familiar en Barrio Kennedy",
      "casa kennedy",
    );
    expect(segments.filter((segment) => segment.match)).toEqual([
      { text: "Casa", match: true },
      { text: "Kennedy", match: true },
    ]);
    expect(segments.map((segment) => segment.text).join("")).toBe(
      "Casa familiar en Barrio Kennedy",
    );
  });

  it("devuelve el texto completo cuando no hay coincidencia o consulta", () => {
    expect(highlightSegments("La Yesquita", "kennedy")).toEqual([
      { text: "La Yesquita", match: false },
    ]);
    expect(highlightSegments("La Yesquita", "  ")).toEqual([
      { text: "La Yesquita", match: false },
    ]);
  });
});
