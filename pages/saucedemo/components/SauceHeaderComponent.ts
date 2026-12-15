import { Locator, Page } from "@playwright/test";

/**
 * Componente compartido: cabecera de SauceDemo (menú lateral y carrito).
 * Aparece en todas las pantallas autenticadas, por eso vive fuera de los Page Objects
 * y se reutiliza por composición desde BasePage.
 */
export class SauceHeaderComponent {
  private readonly page: Page;
  private readonly btnOpenMenu: Locator;
  private readonly linkLogout: Locator;
  private readonly linkCart: Locator;
  private readonly cartBadge: Locator;

  constructor(page: Page) {
    this.page = page;
    this.btnOpenMenu = page.getByRole("button", { name: "Open Menu" });
    this.linkLogout = page.locator('[data-test="logout-sidebar-link"]');
    this.linkCart = page.locator('[data-test="shopping-cart-link"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
  }

  async openCart() {
    await this.linkCart.click();
  }

  /** Cierra sesión y espera a volver a la pantalla de login. */
  async logout() {
    await this.btnOpenMenu.click();
    await this.linkLogout.click();
    // SauceDemo es una SPA: la URL cambia antes de pintar el formulario,
    // por eso esperamos al botón de login y no solo a la URL.
    await this.page.locator('[data-test="login-button"]').waitFor({ state: "visible" });
  }

  async getCartBadgeText() {
    return this.cartBadge.textContent();
  }

  async isCartBadgeVisible() {
    return this.cartBadge.isVisible();
  }
}
