import { Locator, Page } from "@playwright/test";
import { SauceHeader } from "./SauceHeader";
import { toProductSlug } from "../../utils/saucedemo/productSlug";

export class SauceCartPage {
  private readonly page: Page;
  private readonly btnCheckout: Locator;
  private readonly btnContinueShopping: Locator;
  private readonly cartItemNames: Locator;
  private readonly header: SauceHeader;

  constructor(page: Page) {
    this.page = page;
    this.btnCheckout = page.locator('[data-test="checkout"]');
    this.btnContinueShopping = page.locator('[data-test="continue-shopping"]');
    this.cartItemNames = page.locator(
      '[data-test="cart-list"] [data-test="inventory-item-name"]',
    );
    this.header = new SauceHeader(page);
  }

  async waitUntilLoaded(): Promise<void> {
    await this.cartItemNames.first().waitFor({ state: "visible" });
  }

  async getItemCount(): Promise<number> {
    return this.cartItemNames.count();
  }

  async getItemNames(): Promise<string[]> {
    return this.cartItemNames.allTextContents();
  }

  async getCartBadgeText(): Promise<string> {
    return this.header.getCartBadgeText();
  }

  async isCartBadgeVisible(): Promise<boolean> {
    return this.header.isCartBadgeVisible();
  }

  getItemPrice(productName: string): Locator {
    return this.page
      .locator('[data-test="inventory-item"]')
      .filter({ hasText: productName })
      .locator('[data-test="inventory-item-price"]');
  }

  async checkout(): Promise<void> {
    await this.btnCheckout.click();
  }

  async removeProduct(productName: string): Promise<void> {
    await this.page
      .locator(`[data-test="remove-${toProductSlug(productName)}"]`)
      .click();
  }

  async continueShopping(): Promise<void> {
    await this.btnContinueShopping.click();
  }

  async goToShoppingCart(): Promise<void> {
    await this.header.openCart();
  }

  async logout(): Promise<void> {
    await this.header.logout();
  }
}
