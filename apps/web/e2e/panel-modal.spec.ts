import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { demoUsers, login } from "./helpers";

const axeTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function expectNoViolations(page: Page, screen: string) {
  await expect(page).toHaveTitle(/\S/, { timeout: 10_000 });
  // Una animación de entrada mezcla el color del texto con el fondo y axe mide
  // ese fotograma intermedio (un globo verde al 80 % daba 4,33:1). Se esperan
  // las animaciones finitas para medir el estado final.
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
  const results = await new AxeBuilder({ page }).withTags(axeTags).analyze();
  const summary = results.violations
    .map(
      (violation) =>
        `${violation.id}: ${violation.help} (${violation.nodes.length} nodo(s))`,
    )
    .join("\n");
  expect(results.violations, `${screen}\n${summary}`).toHaveLength(0);
}

test.describe("panel modal-first", () => {
  test("bandeja dividida, visitas y perfil en modal", async ({ page }) => {
    await login(page, demoUsers.interested);

    // Bandeja: la lista y la conversación conviven en la misma vista.
    await page.goto("/panel/mensajes");
    await expect(
      page.getByRole("heading", { level: 1, name: "Mensajes" }),
    ).toBeVisible();
    await expect(page.getByText("Selecciona una conversación")).toBeVisible();
    await expectNoViolations(page, "Bandeja sin conversación");

    await page.locator(".message-row").first().click();
    await expect(page).toHaveURL(/\/panel\/mensajes\?conversacion=/);
    await expect(page.locator(".message-thread")).toBeVisible();
    await expect(page.locator(".message-inbox")).toBeVisible();
    await expectNoViolations(page, "Bandeja con conversación");

    const body = `Mensaje de prueba E2E ${Date.now()}`;
    await page.getByLabel("Mensaje", { exact: true }).fill(body);
    await page.getByRole("button", { name: "Enviar" }).click();
    await expect(page.getByText("Mensaje enviado")).toBeVisible();
    await expect(page.locator(".message-thread").getByText(body)).toBeVisible();

    // El enlace antiguo de conversación redirige a la vista dividida.
    const conversationId = new URL(page.url()).searchParams.get("conversacion");
    expect(conversationId).toBeTruthy();
    await page.goto(`/panel/mensajes/${conversationId}`);
    await expect(page).toHaveURL(
      new RegExp(
        `/panel/mensajes\\?conversacion=${conversationId!.replace(
          /[.*+?^${}()|[\]\\]/g,
          "\\$&",
        )}$`,
      ),
    );

    // Visitas: el detalle se abre sobre la agenda y Escape lo cierra.
    await page.goto("/panel/visitas");
    await expect(
      page.getByRole("heading", { level: 1, name: "Visitas" }),
    ).toBeVisible();
    await page.locator(".visit-item-link").first().click();
    await expect(page).toHaveURL(/\/panel\/visitas\?visita=/);
    const visitDialog = page.getByRole("dialog");
    await expect(visitDialog).toBeVisible();
    await expect(visitDialog.getByText("Notas de la visita")).toBeVisible();
    await expectNoViolations(page, "Detalle de visita en modal");
    await page.keyboard.press("Escape");
    await expect(visitDialog).toBeHidden();
    await expect(page).toHaveURL(/\/panel\/visitas$/);

    // Perfil: se abre desde el menú de cuenta sin salir de la página actual.
    await page.getByRole("button", { name: /menú de cuenta/ }).click();
    await page.getByRole("menuitem", { name: "Mi perfil" }).click();
    await expect(page).toHaveURL(/\/panel\/visitas\?perfil=1$/);
    const profileDialog = page.getByRole("dialog");
    await expect(
      profileDialog.getByRole("heading", { name: "Mi perfil" }),
    ).toBeVisible();
    await expect(profileDialog.getByText("Foto de perfil")).toBeVisible();
    await expect(
      profileDialog.getByRole("tab", { name: "Cuenta" }),
    ).toBeVisible();
    await expectNoViolations(page, "Perfil en modal");
    await page.keyboard.press("Escape");
    await expect(profileDialog).toBeHidden();
    await expect(page).toHaveURL(/\/panel\/visitas$/);

    // La ruta antigua del perfil redirige al modal del panel.
    await page.goto("/panel/perfil");
    await expect(page).toHaveURL(/\/panel\?perfil=1$/);
    await expect(
      page.getByRole("dialog").getByRole("heading", { name: "Mi perfil" }),
    ).toBeVisible();
  });
});
