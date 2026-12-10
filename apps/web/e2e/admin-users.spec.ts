import { expect, test, type Page } from "@playwright/test";

import { demoUsers, login } from "./helpers";

const AGENCY = {
  name: "Inmobiliaria de prueba E2E",
  email: "agencia@e2e.mihogar.co",
  legalName: "Inmobiliaria de Prueba S.A.S.",
  nit: "900123456-7",
};

const SUSPENSION_REASON =
  "Datos comerciales incompletos durante la prueba automatizada.";

async function openAgency(page: Page) {
  await page.goto("/admin/usuarios");
  const search = page.getByRole("search", { name: "Buscar usuarios" });
  await search
    .getByLabel("Buscar por nombre, correo, teléfono o NIT")
    .fill(AGENCY.email);
  await search.getByRole("button", { name: "Buscar" }).click();
  await expect(page).toHaveURL(/q=agencia(%40|@)e2e\.mihogar\.co/);

  await page.getByRole("link", { name: new RegExp(AGENCY.name) }).click();
  await expect(page).toHaveURL(/usuario=/);

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  return dialog;
}

test.describe.configure({ mode: "serial" });

test.describe("gestión administrativa de cuentas", () => {
  test("busca cuentas y abre la ficha en un modal con enlace profundo", async ({
    page,
  }) => {
    await login(page, demoUsers.admin);
    const dialog = await openAgency(page);

    await expect(
      dialog.getByRole("heading", { name: AGENCY.name, exact: true }),
    ).toBeVisible();
    await expect(dialog.getByText(AGENCY.legalName)).toBeVisible();
    await expect(dialog.getByText(AGENCY.nit)).toBeVisible();
    await expect(
      dialog.getByRole("heading", { name: "Acceso a la cuenta" }),
    ).toBeVisible();

    await dialog.getByRole("button", { name: "Cerrar" }).click();
    await expect(dialog).toBeHidden();
    await expect(page).not.toHaveURL(/usuario=/);
  });

  test("verifica una inmobiliaria y controla su acceso con auditoría", async ({
    page,
  }) => {
    await login(page, demoUsers.admin);
    const dialog = await openAgency(page);

    const removeVerification = dialog.getByRole("button", {
      name: "Retirar verificación",
    });
    if (await removeVerification.isVisible()) {
      await removeVerification.click();
      await expect(
        dialog
          .getByRole("status")
          .filter({ hasText: "Verificación retirada." }),
      ).toBeVisible();
    }

    await dialog
      .getByRole("button", { name: "Verificar inmobiliaria" })
      .click();
    await expect(
      dialog
        .getByRole("status")
        .filter({ hasText: "Inmobiliaria verificada." }),
    ).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Retirar verificación" }),
    ).toBeVisible();
    await expect(
      dialog.locator(".admin-user-badges").getByText("Verificada", { exact: true }),
    ).toBeVisible();

    await dialog
      .getByRole("button", { name: "Retirar verificación" })
      .click();
    await expect(
      dialog.getByRole("status").filter({ hasText: "Verificación retirada." }),
    ).toBeVisible();

    const role = dialog.getByRole("combobox", { name: "Rol" });
    await role.selectOption("ADMIN");
    await dialog.getByRole("button", { name: "Guardar rol" }).click();
    await expect(
      dialog.getByRole("status").filter({ hasText: "Rol actualizado." }),
    ).toBeVisible();
    await expect(
      dialog
        .locator(".admin-user-badges")
        .getByText("Administrador", { exact: true }),
    ).toBeVisible();

    await role.selectOption("USER");
    await dialog.getByRole("button", { name: "Guardar rol" }).click();
    await expect(
      dialog
        .locator(".admin-user-badges")
        .getByText("Usuario", { exact: true }),
    ).toBeVisible();

    await dialog.getByRole("button", { name: "Suspender cuenta" }).click();
    await dialog
      .getByLabel("Motivo de la suspensión")
      .fill(SUSPENSION_REASON);
    await dialog
      .getByRole("button", { name: "Confirmar suspensión" })
      .click();
    await expect(
      dialog
        .getByRole("status")
        .filter({ hasText: "Cuenta suspendida y sesiones cerradas." }),
    ).toBeVisible();
    await expect(
      dialog.locator(".admin-user-badges").getByText("Suspendida", { exact: true }),
    ).toBeVisible();
    await expect(dialog.getByText(SUSPENSION_REASON).first()).toBeVisible();

    const reactivate = dialog.getByRole("button", {
      name: "Reactivar cuenta",
    });
    await expect(reactivate).toBeVisible();
    await reactivate.click();
    await expect(
      dialog.getByRole("status").filter({ hasText: "Cuenta reactivada." }),
    ).toBeVisible();
    await expect(
      dialog.locator(".admin-user-badges").getByText("Activa", { exact: true }),
    ).toBeVisible();

    await page.goto("/admin/auditoria");
    await expect(
      page.getByRole("heading", { level: 1, name: "Auditoría" }),
    ).toBeVisible();
    await expect(
      page
        .getByRole("row")
        .filter({ hasText: "Cuenta suspendida" })
        .filter({ hasText: AGENCY.name })
        .first(),
    ).toBeVisible();
    await expect(
      page
        .getByRole("row")
        .filter({ hasText: "Cuenta reactivada" })
        .filter({ hasText: AGENCY.name })
        .first(),
    ).toBeVisible();
  });

  test("una cuenta sin rol administrativo no entra al directorio", async ({
    page,
  }) => {
    await login(page, demoUsers.interested);
    await page.goto("/admin/usuarios");
    await expect(page).toHaveURL(/\/sin-acceso$/);
  });
});
