import { expect, Locator, Page } from "@playwright/test";

export class SauceInventoryPage {
  private readonly page: Page;
  private readonly inventoryTitle: Locator;
  private readonly productNames: Locator;
  private readonly productPrices: Locator;
  private readonly sortControl: Locator;
  private readonly inventoryItems: Locator;
  private readonly cartBadge: Locator;

  constructor(page: Page) {
    this.page = page;
    this.inventoryTitle = page.getByText("Products", { exact: true });
    this.productNames = page.locator(".inventory_item_name");
    this.productPrices = page.locator(".inventory_item_price");
    this.sortControl = page.locator('[data-test="product-sort-container"]');
    this.inventoryItems = page.locator('[data-test="inventory-item"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
  }
  /*
  async goto() {
    await this.page.goto("https://www.saucedemo.com/");
  }
*/
  async orderByName(option: string, expectedResult: string) {
    await this.page.locator(".product_sort_container").selectOption(option);
    const firstProductName = await this.page
      .locator(".inventory_item_name")
      .first()
      .textContent();
    expect(firstProductName).toBe(expectedResult);
  }

  // Luego comprueba que los nombres visibles estén realmente en ese orden.
  async getProductNames() {
    return this.productNames.allTextContents();
  }
  // Luego comprueba que los precios visibles estén realmente en ese orden.
  async getProductPrices() {
    return this.productPrices.allTextContents();
  }

  async addProductToCart(productName: string) {
    await this.page
      .locator(".inventory_item")
      .filter({ hasText: productName })
      .getByRole("button", { name: "Add to cart" })
      .click();
  }

  async getCartBadgeText() {
    return this.page.locator(".shopping_cart_badge").textContent();
  }

  async isCartBadgeVisible() {
    return this.page.locator(".shopping_cart_badge").isVisible();
  }

  async openCart() {
    await this.page.locator(".shopping_cart_link").click();
  }

  async orderByPrice(option: string, expectedResult: string) {
    await this.page.locator(".product_sort_container").selectOption(option);
    const firstProductPrice = await this.page
      .locator(".inventory_item_price")
      .first()
      .textContent();
    expect(firstProductPrice).toBe(expectedResult);
  }

  async openProductDetail(productName: string) {
    await this.page.getByText(productName, { exact: true }).click();
  }

  async openInventoryDirectly() {
    await this.page.goto("https://www.saucedemo.com/inventory.html");
  }

  // ===== Clase 5 - Ejercicios 22 a 25 =====

  // Ej 22 y 23: elige una opción del combo de orden y valida su value ("lohi", "za").
  async sortBy(optionLabel: string, expectedValue: string) {
    await this.sortControl.selectOption({ label: optionLabel });
    await expect(this.sortControl).toHaveValue(expectedValue);
  }

  // Ej 24: filtra las tarjetas por nombre y valida que haya una sola y visible.
  async expectOnlyProduct(productName: string) {
    const matchingProduct = this.inventoryItems
      .filter({ hasText: productName });
    await expect(matchingProduct).toHaveCount(1);
    await expect(matchingProduct).toBeVisible();
  }

  // Ej 25: valida el número que muestra el badge del carrito.
  async expectCartCount(count: number) {
    await expect(this.cartBadge).toHaveText(String(count));
  }
}