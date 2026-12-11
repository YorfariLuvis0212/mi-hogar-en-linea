import { expect, test } from "@playwright/test";

import { demoUsers, login } from "./helpers";

const FIXTURE_REPORT = "Reporte de prueba para moderación";

test.describe.configure({ mode: "serial" });

test.describe("revisión administrativa en modal", () => {
  test("abre una publicación pendiente sobre la cola y conserva el enlace profundo", async ({
    page,
  }) => {
    await login(page, demoUsers.admin);
    await page.goto("/admin/publicaciones?estado=pendientes");

    const row = page.locator(".admin-table tbody tr").first();
    const title = (await row.locator(".admin-row-title").textContent())?.trim();
    expect(title).toBeTruthy();
    await row.getByRole("link").click();

    await expect(page).toHaveURL(/publicacion=/);
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole("heading", { name: title!, exact: true }),
    ).toBeVisible();
    await expect(
      dialog.getByRole("heading", { name: "Contenido de la publicación" }),
    ).toBeVisible();
    await expect(
      dialog.getByRole("heading", { name: "Decisión" }),
    ).toBeVisible();

    await page.reload();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: title!, exact: true }),
    ).toBeVisible();

    const id = new URL(page.url()).searchParams.get("publicacion");
    expect(id).toBeTruthy();

    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Cerrar" })
      .click();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page).not.toHaveURL(/publicacion=/);
    await expect(page).toHaveURL(/estado=pendientes/);

    await page.goto(`/admin/publicaciones/${id}`);
    await expect(page).toHaveURL(/publicacion=/);
    await expect(page.getByRole("dialog")).toBeVisible();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Cerrar" })
      .click();
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("resuelve un reporte desde el modal y lo retira de la bandeja", async ({
    page,
  }) => {
    await login(page, demoUsers.admin);
    await page.goto("/admin/reportes");

    const search = page.getByRole("search", { name: "Buscar en reportes" });
    await search.getByLabel("Buscar en la bandeja").fill(FIXTURE_REPORT);
    await search.getByRole("button", { name: "Buscar" }).click();
    await expect(page).toHaveURL(/q=Reporte/);

    const row = page
      .getByRole("row")
      .filter({ hasText: FIXTURE_REPORT })
      .first();
    await row.getByRole("link").click();

    await expect(page).toHaveURL(/reporte=/);
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole("heading", { name: "Detalle del reporte" }),
    ).toBeVisible();
    await expect(dialog.getByText(FIXTURE_REPORT)).toBeVisible();

    await dialog
      .locator(".admin-review-choices label")
      .filter({ hasText: "Resolver" })
      .click();
    await dialog
      .getByLabel("Nota interna (opcional)")
      .fill("Caso atendido durante la prueba automatizada.");
    await dialog.getByRole("button", { name: "Guardar decisión" }).click();
    await expect(dialog.getByRole("status")).toContainText(
      "Estado del reporte actualizado.",
    );

    await dialog.getByRole("button", { name: "Cerrar" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(
      page.getByRole("row").filter({ hasText: FIXTURE_REPORT }),
    ).toHaveCount(0);
  });
});
