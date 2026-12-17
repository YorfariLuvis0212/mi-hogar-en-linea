import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { demoUsers, login } from "./helpers";

const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function expectNoViolations(page: Page, screen: string) {
  // Next transmite los metadatos de las rutas dinámicas después del contenido;
  // esperamos a que el título vuelva a estar presente antes de medir.
  await expect(page).toHaveTitle(/\S/, { timeout: 10_000 });
  // Las animaciones de entrada mezclan color y fondo; axe mediría el fotograma
  // intermedio. Se esperan las animaciones finitas antes de medir.
  await page.evaluate(async () => {
    const running = document
      .getAnimations()
      .filter((animation) => {
        const end = animation.effect?.getComputedTiming().endTime;
        return typeof end === "number" && Number.isFinite(end);
      })
      .map((animation) => animation.finished.catch(() => undefined));
    await Promise.race([
      Promise.all(running),
      new Promise((resolve) => setTimeout(resolve, 1_500)),
    ]);
  });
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

    await page.locator("a.owner").click();
    await expect(page).toHaveURL(/\/anunciantes\/[^/]+$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expectNoViolations(page, "Perfil del anunciante");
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
    // Base UI asocia la etiqueta del checkbox después de hidratar; medimos
    // cuando el control ya tiene nombre accesible.
    await expect(
      page.locator('[data-slot="checkbox"]').first(),
    ).toHaveAttribute("aria-labelledby", "terms-hint");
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

    await page
      .locator(".admin-table tbody tr")
      .first()
      .getByRole("link")
      .click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expectNoViolations(page, "Revisión de publicación en modal");
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Cerrar" })
      .click();
    await expect(page.getByRole("dialog")).toBeHidden();
  });
});
