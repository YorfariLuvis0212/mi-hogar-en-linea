import { expect, test } from "@playwright/test";

test.describe("PWA y SEO", () => {
  test("el manifest declara iconos, atajos y modo standalone", async ({
    request,
  }) => {
    const response = await request.get("/manifest.webmanifest");
    expect(response.ok()).toBeTruthy();

    const manifest = await response.json();
    expect(manifest.name).toBe("Mi Hogar en Línea");
    expect(manifest.short_name).toBe("Mi Hogar");
    expect(manifest.display).toBe("standalone");
    expect(manifest.start_url).toBe("/");
    expect(manifest.icons.length).toBeGreaterThanOrEqual(3);
    expect(
      manifest.icons.some((icon: { purpose?: string }) => {
        return icon.purpose === "maskable";
      }),
    ).toBeTruthy();
    expect(manifest.shortcuts.length).toBeGreaterThan(0);
  });

  test("robots y sitemap exponen solo el sitio público", async ({
    request,
  }) => {
    const robotsResponse = await request.get("/robots.txt");
    expect(robotsResponse.ok()).toBeTruthy();
    const robots = await robotsResponse.text();
    expect(robots).toContain("Sitemap:");
    expect(robots).toContain("Disallow: /panel");
    expect(robots).toContain("Disallow: /admin");

    const sitemapResponse = await request.get("/sitemap.xml");
    expect(sitemapResponse.ok()).toBeTruthy();
    const sitemap = await sitemapResponse.text();
    expect(sitemap).toContain("<urlset");
    expect(sitemap).toContain("/inmuebles");
    expect(sitemap).not.toContain("/panel");
  });

  test("los iconos de la aplicación están disponibles", async ({ request }) => {
    for (const path of [
      "/brand/logo-face-tile-192.png",
      "/brand/logo-face-tile-512.png",
      "/brand/logo-face-maskable-512.png",
    ]) {
      const response = await request.get(path);
      expect(response.ok()).toBeTruthy();
      expect(response.headers()["content-type"]).toContain("image/png");
    }
  });

  test.describe("service worker", () => {
    test.skip(
      process.env.E2E_PROD !== "1",
      "El service worker solo se registra en el build de producción.",
    );

    test("sirve la página offline cuando no hay red", async ({
      page,
      context,
    }) => {
      await page.goto("/");
      await expect
        .poll(
          () =>
            page.evaluate(async () => {
              if (!navigator.serviceWorker.controller) return false;
              return Boolean(await caches.match("/offline"));
            }),
          { timeout: 20_000 },
        )
        .toBe(true);

      try {
        await context.setOffline(true);
        const response = await page.goto("/inmuebles");
        expect(response?.status()).toBe(200);
        await expect(
          page.getByRole("heading", { name: "Sin conexión" }),
        ).toBeVisible();
      } finally {
        await context.setOffline(false);
      }
    });
  });
});
