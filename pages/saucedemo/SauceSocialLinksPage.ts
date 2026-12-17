import { Locator, Page } from "@playwright/test";

// Limita las redes admitidas a los enlaces que SauceDemo muestra en su footer.
export type SocialNetwork = "X" | "Facebook" | "LinkedIn";

/**
 * Representa el footer de SauceDemo y concentra las interacciones con sus
 * enlaces sociales. De este modo, el test no depende de selectores del DOM.
 */
export class SauceSocialLinksPage {
  private readonly page: Page;
  private readonly footer: Locator;

  constructor(page: Page) {
    this.page = page;
    this.footer = page.locator("footer");
  }

  /**
   * Obtiene el enlace de una red social por su nombre accesible, sin depender
   * de clases CSS ni de la forma visual del icono.
   */
  getSocialLink(network: SocialNetwork): Locator {
    return this.footer.getByRole("link", { name: network, exact: true });
  }

  /**
   * Desplaza la pagina hasta el footer para que los enlaces sean visibles antes
   * de interactuar con ellos.
   */
  async scrollToFooter(): Promise<void> {
    await this.footer.scrollIntoViewIfNeeded();
  }

  /**
   * Abre la red indicada y espera el popup generado por target=_blank.
   * Devuelve la nueva pagina para que el test pueda comprobarla y cerrarla.
   */
  async openSocialLink(network: SocialNetwork): Promise<Page> {
    const [socialPage] = await Promise.all([
      this.page.waitForEvent("popup"),
      this.getSocialLink(network).click(),
    ]);

    return socialPage;
  }
}
