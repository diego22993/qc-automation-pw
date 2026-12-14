import { expect, test } from "../fixtures/saucedemo.fixture";
import {
  SauceFooter,
  SocialNetwork,
} from "../../pages/saucedemo/SauceFooter";

type SocialLinkCase = {
  network: SocialNetwork;
  label: string;
  expectedUrl: string;
};

// Destinos esperados, verificados en el DOM real del footer.
const SOCIAL_LINKS: SocialLinkCase[] = [
  { network: "x", label: "X", expectedUrl: "https://x.com/saucelabs" },
  {
    network: "facebook",
    label: "Facebook",
    expectedUrl: "https://www.facebook.com/saucelabs",
  },
  {
    network: "linkedin",
    label: "LinkedIn",
    expectedUrl: "https://www.linkedin.com/company/sauce-labs/",
  },
];

test.describe(
  "SauceDemo - Enlaces sociales",
  { tag: ["@saucedemo", "@social"] },
  () => {
    // Los sitios externos no se cargan: se responde un HTML vacío a cualquier
    // request hacia esos dominios, así el test no depende de su disponibilidad.
    test.beforeEach(async ({ context, authenticatedInventoryPage }) => {
      await context.route(
        /^https:\/\/(x\.com|www\.facebook\.com|www\.linkedin\.com)\//,
        (route) =>
          route.fulfill({
            status: 200,
            contentType: "text/html",
            body: "<html><head><title>externo</title></head><body></body></html>",
          }),
      );
      await authenticatedInventoryPage.waitUntilLoaded();
    });

    for (const { network, label, expectedUrl } of SOCIAL_LINKS) {
      test(`el enlace de ${label} tiene el destino esperado y abre en una pestaña nueva`, async ({
        page,
      }) => {
        const footer = new SauceFooter(page);

        await test.step(`Verifica el destino del enlace de ${label}`, async () => {
          await expect(footer.socialLink(network)).toBeVisible();
          await expect(footer.socialLink(network)).toHaveAttribute(
            "href",
            expectedUrl,
          );
        });

        await test.step("Verifica que el enlace abre una pestaña nueva", async () => {
          await expect(footer.socialLink(network)).toHaveAttribute(
            "target",
            "_blank",
          );
        });

        await test.step(`Abre ${label} y comprueba que se abrió la pestaña nueva`, async () => {
          const popup = await footer.openSocialLink(network);
          await expect(popup).toHaveURL(expectedUrl);
          expect(popup).not.toBe(page);
          await popup.close();
        });

        await test.step("Vuelve a SauceDemo", async () => {
          await page.bringToFront();
          await expect(page).toHaveURL(/inventory\.html/);
          await expect(footer.socialLink(network)).toBeVisible();
        });
      });
    }
  },
);
