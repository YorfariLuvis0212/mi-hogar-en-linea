import { expect, type Page } from "@playwright/test";

export const demoUsers = {
  admin: {
    email: process.env.E2E_ADMIN_EMAIL ?? "admin@demo.mihogar.co",
    password: process.env.E2E_ADMIN_PASSWORD ?? "Admin1234",
  },
  interested: {
    email: process.env.E2E_INTERESTED_EMAIL ?? "interesado@demo.mihogar.co",
    password: process.env.E2E_INTERESTED_PASSWORD ?? "Interesado1234",
  },
};

export async function login(
  page: Page,
  user: { email: string; password: string },
) {
  await page.goto("/ingresar");
  await page.getByLabel("Correo electrónico").fill(user.email);
  await page.getByLabel("Contraseña", { exact: true }).fill(user.password);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page).toHaveURL(/\/panel$/, { timeout: 15_000 });
}
