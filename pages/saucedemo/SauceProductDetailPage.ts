import { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class SauceProductDetailPage extends BasePage {
  private readonly shoppingCartLink: Locator;
  private readonly productImage: Locator;
  private readonly productName: Locator;
  private readonly productDescription: Locator;
  private readonly productPrice: Locator;
  private readonly btnAddToCart: Locator;
  private readonly btnBackToProducts: Locator;

  constructor(page: Page) {
    super(page);
    this.btnAddToCart = page.locator('[data-test="add-to-cart"]');
    this.productName = page.locator('[data-test="inventory-item-name"]');
    this.productDescription = page.locator('[data-test="inventory-item-desc"]');
    this.productPrice = page.locator('[data-test="inventory-item-price"]');
    this.shoppingCartLink = page.locator('[data-test="shopping-cart-link"]');
    this.productImage = page.locator(
      '[data-test="item-sauce-labs-backpack-img"]',
    );
    this.btnBackToProducts = page.locator('[data-test="back-to-products"]');
  }

  async addToCart() {
    await this.btnAddToCart.isVisible();
    await this.btnAddToCart.click();
  }

  async isRemoveButtonVisible() {
    return await this.btnAddToCart.isVisible();
  }
  async isAddToCartButtonVisible() {
    return await this.btnAddToCart.isVisible();
  }

  async isProductNameVisible() {
    return await this.productName.isVisible();
  }

  async isProductDescriptionVisible() {
    return await this.productDescription.isVisible();
  }

  async isProductPriceVisible() {
    return await this.productPrice.isVisible();
  }

  async toggleAddToCart() {
    if (await this.isAddToCartButtonVisible()) {
      await this.addToCart();
    } else if (await this.isRemoveButtonVisible()) {
      await this.btnAddToCart.click();
    }
  }

  async isShoppingCartLinkVisible() {
    return await this.shoppingCartLink.isVisible();
  }
  async isProductImageVisible() {
    return await this.productImage.isVisible();
  }

  async goToShoppingCart() {
    await this.shoppingCartLink.click();
  }
  async goBackToProducts() {
    await this.btnBackToProducts.click();
  }
  /** Espera a que cargue el detalle del producto (evita leer la URL antes de navegar). */
  async validateUrl() {
    await this.page.waitForURL(/inventory-item\.html/);
    // SPA: la URL cambia antes de renderizar; "Back to products" solo existe en el detalle.
    await this.btnBackToProducts.waitFor({ state: "visible" });
    return true;
  }
}
