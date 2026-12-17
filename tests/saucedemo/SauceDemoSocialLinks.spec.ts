import { expect, test } from "../fixtures/saucedemo.fixture";
import {
  SauceSocialLinksPage,
  type SocialNetwork,
} from "../../pages/saucedemo/SauceSocialLinksPage";

type SocialLinkExpectation = {
  network: SocialNetwork;
  destination: string;
};

// Centraliza los destinos esperados para ejecutar la misma validacion en cada red.
const socialLinks: SocialLinkExpectation[] = [
  {
    network: "X",
    destination: "https://x.com/saucelabs",
  },
  {
    network: "Facebook",
    destination: "https://www.facebook.com/saucelabs",
  },
  {
    network: "LinkedIn",
    destination: "https://www.linkedin.com/company/sauce-labs/",
  },
];

test.describe(
  "SauceDemo - Redes sociales",
  { tag: ["@saucedemo", "@social"] },
  () => {
    for (const { network, destination } of socialLinks) {
      // Cada red se prueba de forma independiente usando una sesion autenticada nueva.
      test(`abre ${network} con el destino esperado y vuelve a SauceDemo`, async ({
        page,
        authenticatedInventoryPage,
      }) => {
        const socialLinksPage = new SauceSocialLinksPage(page);
        await socialLinksPage.scrollToFooter();

        // El destino se valida desde el enlace; no se inspecciona el sitio externo.
        const socialLink = socialLinksPage.getSocialLink(network);
        await expect(socialLink).toBeVisible();
        await expect(socialLink).toHaveAttribute("href", destination);
        await expect(socialLink).toHaveAttribute("target", "_blank");

        // Conserva la URL original para comprobar el regreso al inventario.
        const sauceDemoUrl = page.url();
        const socialPage = await socialLinksPage.openSocialLink(network);

        // La apertura de otra Page confirma que el enlace genero una nueva pestana.
        expect(socialPage).not.toBe(page);
        expect(socialPage.isClosed()).toBe(false);

        // Cierra la red social y recupera el foco sin depender de su contenido.
        await socialPage.close();
        await page.bringToFront();

        await expect(page).toHaveURL(sauceDemoUrl);
        await authenticatedInventoryPage.waitUntilLoaded();
      });
    }
  },
);
