import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { demoUsers, login } from "./helpers";

const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function expectNoViolations(page: Page, screen: string) {
  // Next transmite los metadatos de las rutas dinámicas después del contenido;
  // esperamos a que el título vuelva a estar presente antes de medir.
  await expect(page).toHaveTitle(/\S/, { timeout: 10_000 });
  const results = await new AxeBuilder({ page }).withTags(tags).analyze();
  const summary = results.violations
    .map(
      (violation) =>
        `${violation.id}: ${violation.help} (${violation.nodes.length} nodo(s))`,
    )
    .join("\n");
  expect(results.violations, `${screen}\n${summary}`).toHaveLength(0);
}

test.describe("accesibilidad WCAG 2.2 AA", () => {
  test("portada, catálogo y ficha", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 1, name: /Quibdó/ }),
    ).toBeVisible();
    await expectNoViolations(page, "Portada");

    await page.goto("/inmuebles");
    await expect(
      page.getByRole("heading", { level: 1, name: "Viviendas en arriendo" }),
    ).toBeVisible();
    await expectNoViolations(page, "Catálogo");

    await page.locator(".inventory .listing h3 a").first().click();
    await expect(page).toHaveURL(/\/inmuebles\/[^/]+--/);
    await expectNoViolations(page, "Ficha de vivienda");
  });

  test("ingreso y registro", async ({ page }) => {
    await page.goto("/ingresar");
    await expect(
      page.getByRole("heading", { name: "Inicia sesión" }),
    ).toBeVisible();
    await expectNoViolations(page, "Ingreso");

    await page.goto("/registro");
    await expect(
      page.getByRole("heading", { name: "Crear cuenta" }),
    ).toBeVisible();
    await expectNoViolations(page, "Registro");
  });

  test("panel de usuario", async ({ page }) => {
    await login(page, demoUsers.interested);
    await expect(
      page.getByRole("heading", { name: "Hola, Carlos" }),
    ).toBeVisible();
    await expectNoViolations(page, "Panel");
  });

  test("administración y bandeja", async ({ page }) => {
    await login(page, demoUsers.admin);
    await page.goto("/admin");
    await expect(
      page.getByRole("heading", { name: "Resumen de administración" }),
    ).toBeVisible();
    await expectNoViolations(page, "Administración");

    await page.goto("/admin/publicaciones");
    await expect(
      page.getByRole("heading", { level: 1, name: "Publicaciones" }),
    ).toBeVisible();
    await expectNoViolations(page, "Bandeja de publicaciones");
  });
});
