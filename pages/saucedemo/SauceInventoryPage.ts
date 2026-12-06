import { Locator, Page } from "@playwright/test";
import { SauceHeader } from "./SauceHeader";

export type ProductSortOption = "az" | "za" | "lohi" | "hilo";

export class SauceInventoryPage {
  private readonly page: Page;
  private readonly inventoryTitle: Locator;
  private readonly productNames: Locator;
  private readonly productPrices: Locator;
  private readonly inventoryItems: Locator;
  private readonly sortSelect: Locator;
  private readonly header: SauceHeader;
  private readonly productImages: Locator;
  private readonly productDescriptions: Locator;

  constructor(page: Page) {
    this.page = page;
    this.inventoryTitle = page.locator('[data-test="title"]');
    this.productNames = page.locator('[data-test="inventory-item-name"]');
    this.productPrices = page.locator('[data-test="inventory-item-price"]');
    this.inventoryItems = page.locator('[data-test="inventory-item"]');
    this.sortSelect = page.locator('[data-test="product-sort-container"]');
    this.header = new SauceHeader(page);
    this.productImages = page.locator('[data-test="inventory-item"] img');
    this.productDescriptions = page.locator('[data-test="inventory-item-desc"]');
  }

  async waitUntilLoaded(): Promise<void> {
    await this.inventoryTitle.waitFor({ state: "visible" });
  }

  async sortBy(option: ProductSortOption): Promise<void> {
    await this.sortSelect.selectOption(option);
  }

  async sortByLowToHigh(): Promise<void> {
    await this.sortBy("lohi");
  }

  async sortByHighToLow(): Promise<void> {
    await this.sortBy("hilo");
  }

  async sortByNameAToZ(): Promise<void> {
    await this.sortBy("az");
  }

  async sortByNameZToA(): Promise<void> {
    await this.sortBy("za");
  }

  async getProductNames(): Promise<string[]> {
    return this.productNames.allTextContents();
  }

  async getProductPrices(): Promise<string[]> {
    return this.productPrices.allTextContents();
  }

  async addProductToCart(productName: string): Promise<void> {
    await this.inventoryItems
      .filter({ hasText: productName })
      .getByRole("button", { name: "Add to cart" })
      .click();
  }

  async getCartBadgeText(): Promise<string> {
    return this.header.getCartBadgeText();
  }

  async isCartBadgeVisible(): Promise<boolean> {
    return this.header.isCartBadgeVisible();
  }

  async openCart(): Promise<void> {
    await this.header.openCart();
  }

  async openProductDetail(productName: string): Promise<void> {
    await this.page.getByText(productName, { exact: true }).click();
  }

  async openInventoryDirectly(): Promise<void> {
    await this.page.goto("/inventory.html");
  }

  // Devuelve una lista con la dirección src de la imagen de cada producto
  async getProductImages(): Promise<string[]> {
    //this.productImages es un locator que apunta a todas las imágenes de los productos
    //evaluateAll permite ejecutar una función en todos los elementos del locator y devolver un array con los resultados
    //imgs.map devuelve un array nuevo con el src de cada imagen, usando getAttribute
    //si getAttribute devuelve null, se reemplaza por un texto vacío para devolver siempre string[]
    return this.productImages.evaluateAll((imgs) =>
      imgs.map((img) => img.getAttribute("src") ?? ""),
    );
  }

  async getProductDescriptions(): Promise<string[]> {
    return this.productDescriptions.allTextContents();
  }

}

