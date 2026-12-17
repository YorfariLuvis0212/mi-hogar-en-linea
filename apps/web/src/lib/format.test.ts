import { describe, expect, it } from "vitest";

import {
  formatCurrency,
  formatDate,
  formatListTimestamp,
} from "@/lib/format";

describe("formato es-CO", () => {
  it("formatea pesos colombianos sin centavos", () => {
    expect(formatCurrency(950000)).toMatch(/950\.000/);
    expect(formatCurrency(1600000.5)).toMatch(/1\.600\.001/);
    expect(formatCurrency(950000)).not.toMatch(/,00/);
  });

  it("devuelve guion para valores no numéricos", () => {
    expect(formatCurrency(Number.NaN)).toBe("—");
  });

  it("formatea fechas en la zona horaria de Bogotá", () => {
    expect(formatDate(new Date("2026-01-15T12:00:00Z"))).toBe("15/01/2026");
  });

  it("compacta la fecha de la bandeja según la cercanía", () => {
    const now = new Date("2026-12-12T02:00:00Z");
    expect(formatListTimestamp(new Date("2026-12-11T23:30:00Z"), now)).toBe(
      "6:30 p. m.",
    );
    expect(formatListTimestamp(new Date("2026-03-05T15:00:00Z"), now)).toBe(
      "5 de mar",
    );
    expect(formatListTimestamp(new Date("2025-03-05T15:00:00Z"), now)).toBe(
      "5/03/2025",
    );
  });
});
