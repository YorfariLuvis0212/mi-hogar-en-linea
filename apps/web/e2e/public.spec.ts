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

  test("la ficha enlaza el sector en el mapa y el perfil del anunciante", async ({
    page,
  }) => {
    await page.goto("/inmuebles");

    const card = page
      .locator(".inventory .listing")
      .filter({ hasText: "Apartamento de prueba en el Malecón" })
      .first();
    await card.locator("h3 a").click();

    const map = page.getByRole("link", { name: /ver ubicación en el mapa/i });
    await expect(map).toHaveAttribute(
      "href",
      "https://www.google.com/maps/search/?api=1&query=5.692,-76.658",
    );
    await expect(map).toHaveAttribute("target", "_blank");

    await page.locator("a.owner").click();
    await expect(page).toHaveURL(/\/anunciantes\/[^/]+$/);
    const profileUrl = page.url();
    await expect(
      page.getByRole("heading", { level: 1, name: "Anunciante de prueba" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "13 viviendas en arriendo" }),
    ).toBeVisible();
    const cards = page.locator(".inventory .listing");
    await expect(cards).toHaveCount(12);
    await expect(page.getByText("Página 1 de 2")).toBeVisible();

    await page.getByRole("link", { name: "Siguiente" }).click();
    await expect(page).toHaveURL(/\/anunciantes\/[^/]+\?pagina=2#viviendas$/);
    await expect(page.getByText("Página 2 de 2")).toBeVisible();
    await expect(cards).toHaveCount(1);
    await expect(
      page.getByRole("button", { name: "Siguiente" }),
    ).toBeDisabled();
    await expect(page.getByRole("link", { name: "Anterior" })).toBeVisible();

    // Una página fuera de rango vuelve a la última página real.
    await page.goto(profileUrl + "?pagina=99");
    await expect(page).toHaveURL(profileUrl + "?pagina=2");
    await expect(page.getByText("Página 2 de 2")).toBeVisible();

    // Un parámetro inválido vuelve al perfil canónico sin query.
    await page.goto(profileUrl + "?pagina=abc");
    await expect(page).toHaveURL(profileUrl);
  });

  test("un perfil de anunciante inexistente ofrece salida al catálogo", async ({
    page,
  }) => {
    const response = await page.goto("/anunciantes/no-existe");
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { level: 1, name: "Anunciante no disponible" }),
    ).toBeVisible();
    await page
      .locator("#contenido")
      .getByRole("link", { name: "Explorar viviendas" })
      .click();
    await expect(page).toHaveURL(/\/inmuebles$/);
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
