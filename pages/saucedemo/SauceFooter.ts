import { Locator, Page } from "@playwright/test";

export type SocialNetwork = "x" | "facebook" | "linkedin";

// Footer de SauceDemo. Solo aparece en las pantallas autenticadas (inventario, carrito, etc.).
export class SauceFooter {
  private readonly page: Page;
  readonly footer: Locator;

  constructor(page: Page) {
    this.page = page;
    this.footer = page.locator('[data-test="footer"]');
  }

  socialLink(network: SocialNetwork): Locator {
    return this.footer.locator(`[data-test="social-${network}"]`);
  }

  // Hace clic en el enlace y devuelve la pestaña nueva que abre.
  // Registra la espera del evento antes del clic para no perder la apertura.
  async openSocialLink(network: SocialNetwork): Promise<Page> {
    const [popup] = await Promise.all([
      this.page.context().waitForEvent("page"),
      this.socialLink(network).click(),
    ]);
    return popup;
  }
}
