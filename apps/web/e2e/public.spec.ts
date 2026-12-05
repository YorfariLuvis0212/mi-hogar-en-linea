import { expect, test } from "@playwright/test";

test.describe("sitio público", () => {
  test("la portada presenta la búsqueda y viviendas aprobadas", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Viviendas en arriendo en Quibdó",
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("form", { name: "Buscar viviendas en arriendo" }).first(),
    ).toBeVisible();

    const cards = page.locator(".inventory .listing");
    await expect(cards.first()).toBeVisible();
    await expect(cards.first().getByRole("heading")).toBeVisible();
    await expect(
      page.getByRole("link", { name: /ver catálogo/i }),
    ).toBeVisible();

    const jsonLd = (
      await page.locator('script[type="application/ld+json"]').allTextContents()
    ).join(" ");
    expect(jsonLd).toContain('"Organization"');
    expect(jsonLd).toContain('"SearchAction"');
  });

  test("el catálogo abre una ficha con datos estructurados", async ({
    page,
  }) => {
    await page.goto("/inmuebles");
    await expect(
      page.getByRole("heading", { level: 1, name: "Viviendas en arriendo" }),
    ).toBeVisible();

    const firstProperty = page.locator(".inventory .listing h3 a").first();
    await expect(firstProperty).toBeVisible();
    await firstProperty.click();

    await expect(page).toHaveURL(/\/inmuebles\/[^/]+--/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(
      page.getByText("Canon mensual", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Antes de visitar" }),
    ).toBeVisible();

    const jsonLd = (
      await page.locator('script[type="application/ld+json"]').allTextContents()
    ).join(" ");
    expect(jsonLd).toContain('"RealEstateListing"');
    expect(jsonLd).toContain('"BreadcrumbList"');
    expect(jsonLd).toContain('"priceCurrency":"COP"');
  });

  test("la búsqueda por texto filtra y muestra el filtro aplicado", async ({
    page,
  }) => {
    await page.goto("/inmuebles?q=Malec%C3%B3n");

    await expect(page.getByText("Búsqueda · Malecón")).toBeVisible();
    await expect(
      page
        .locator(".inventory .listing")
        .filter({ hasText: "Malecón" })
        .first(),
    ).toBeVisible();
  });

  test("la página offline ofrece reintentar y volver al inicio", async ({
    page,
  }) => {
    await page.goto("/offline");
    await expect(
      page.getByRole("heading", { name: "Sin conexión" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Reintentar" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Ir al inicio" }),
    ).toBeVisible();
  });
});
