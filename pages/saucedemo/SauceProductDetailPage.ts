import { Locator, Page } from "@playwright/test";
import { SauceHeader } from "./SauceHeader";

export class SauceProductDetailPage {
  private readonly page: Page;
  private readonly productDetails: Locator;
  readonly productImage: Locator;
  readonly productName: Locator;
  readonly productDescription: Locator;
  readonly productPrice: Locator;
  readonly addToCartButton: Locator;
  readonly removeFromCartButton: Locator;
  readonly btnBackToProducts: Locator;
  private readonly header: SauceHeader;

  constructor(page: Page) {
    this.page = page;
    this.productDetails = page.locator(".inventory_details");
    this.addToCartButton = this.productDetails.locator(
      '[data-test="add-to-cart"]',
    );
    this.removeFromCartButton = this.productDetails.locator(
      '[data-test="remove"]',
    );
    this.productName = page.locator(".inventory_details_name");
    this.productDescription = page.locator('[data-test="inventory-item-desc"]');
    this.productPrice = page.locator(".inventory_details_price");
    this.productImage = page.locator('[data-test$="-img"]');
    this.btnBackToProducts = page.locator('[data-test="back-to-products"]');
    this.header = new SauceHeader(page);
  }

  get cartBadge(): Locator {
    return this.header.cartBadge;
  }

  async waitUntilLoaded(): Promise<void> {
    await this.productName.waitFor({ state: "visible" });
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }

  async removeFromCart(): Promise<void> {
    await this.removeFromCartButton.click();
  }

  async isRemoveButtonVisible(): Promise<boolean> {
    return this.removeFromCartButton.isVisible();
  }

  async isAddToCartButtonVisible(): Promise<boolean> {
    return this.addToCartButton.isVisible();
  }

  async isProductNameVisible(): Promise<boolean> {
    return this.productName.isVisible();
  }

  async isProductDescriptionVisible(): Promise<boolean> {
    return this.productDescription.isVisible();
  }

  async isProductPriceVisible(): Promise<boolean> {
    return this.productPrice.isVisible();
  }

  async toggleAddToCart(): Promise<void> {
    if (await this.isAddToCartButtonVisible()) {
      await this.addToCart();
      return;
    }

    await this.removeFromCart();
  }

  async isShoppingCartLinkVisible(): Promise<boolean> {
    return this.header.isCartLinkVisible();
  }

  async isProductImageVisible(): Promise<boolean> {
    return this.productImage.isVisible();
  }

  async goToShoppingCart(): Promise<void> {
    await this.header.openCart();
  }

  async goBackToProducts(): Promise<void> {
    await this.btnBackToProducts.click();
  }

  async validateUrl(): Promise<boolean> {
    return this.page.url().includes("inventory-item.html");
  }
}
