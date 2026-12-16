import { expect, test } from "../fixtures/saucedemo.fixture";
import { SauceSocialLinksPage } from "../../pages/saucedemo/SauceSocialLinksPage";
import { loadSauceDemoSocialLinks } from "../../utils/saucedemo/socialLinksProvider";

const SOCIAL_LINKS = loadSauceDemoSocialLinks();

test.describe(
  "SauceDemo - Redes sociales del footer",
  { tag: ["@saucedemo", "@social"] },
  () => {
    for (const { network, expectedHref } of SOCIAL_LINKS) {
      test(`el enlace de ${network} apunta a la cuenta de Sauce Labs`, async ({
        page,
        authenticatedInventoryPage,
      }) => {
        const social = new SauceSocialLinksPage(page);
        const link = social.getLink(network);

        await test.step("El enlace es visible en el footer", async () => {
          await link.scrollIntoViewIfNeeded();
          await expect(link).toBeVisible();
        });

        await test.step("El href coincide con el esperado", async () => {
          await expect(link).toHaveAttribute("href", expectedHref);
        });

        await test.step("Se abre en una pestaña nueva", async () => {
          await expect(link).toHaveAttribute("target", "_blank");
        });

        await test.step("Al hacer clic se abre una pestaña nueva y el inventario no cambia", async () => {
          const popup = await social.openSocialLink(network);
          try {
            expect(popup).not.toBe(page);
            await expect(page).toHaveURL(/inventory\.html/);
            await authenticatedInventoryPage.waitUntilLoaded();
          } finally {
            await popup.close();
          }
        });
      });
    }
  },
);
