import { expect, test } from "@playwright/test";

import { demoUsers, login } from "./helpers";

test.describe("acceso y paneles", () => {
  test("una ruta privada redirige al ingreso", async ({ page }) => {
    await page.goto("/panel");
    await expect(page).toHaveURL(/\/ingresar\?redirect=%2Fpanel$/);
    await expect(
      page.getByRole("heading", { name: "Inicia sesión" }),
    ).toBeVisible();
  });

  test("las credenciales incorrectas muestran un error", async ({ page }) => {
    await page.goto("/ingresar");
    await page.getByLabel("Correo electrónico").fill(demoUsers.admin.email);
    await page.getByLabel("Contraseña", { exact: true }).fill("incorrecta123");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();

    await expect(
      page.getByText("Correo o contraseña incorrectos."),
    ).toBeVisible();
  });

  test("una cuenta interesada entra a su panel", async ({ page }) => {
    await login(page, demoUsers.interested);
    await expect(
      page.getByRole("heading", { name: "Hola, Carlos" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Ver sitio público" }),
    ).toBeVisible();
  });

  test("la administración tiene su propio panel y bandeja", async ({
    page,
  }) => {
    await login(page, demoUsers.admin);
    await page.goto("/admin");

    await expect(
      page.getByRole("heading", { name: "Resumen de administración" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Publicaciones pendientes/ }),
    ).toBeVisible();

    await page.goto("/admin/publicaciones");
    await expect(
      page.getByRole("heading", { level: 1, name: "Publicaciones" }),
    ).toBeVisible();
    await expect(
      page.getByRole("search", { name: "Buscar en publicaciones" }),
    ).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "Filtrar por estado" }),
    ).toBeVisible();
  });
});
