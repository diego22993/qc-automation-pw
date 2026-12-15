import { Locator, Page } from "@playwright/test";
import { SauceHeader } from "./SauceHeader";
import { toProductSlug } from "../../utils/saucedemo/productSlug";

export type ProductSortOption = "az" | "za" | "lohi" | "hilo";

export interface ProductCardData {
  name: string;
  description: string;
  price: string;
  imageSrc: string | null;
}

export class SauceInventoryPage {
  private readonly page: Page;
  private readonly inventoryTitle: Locator;
  private readonly productNames: Locator;
  private readonly productPrices: Locator;
  private readonly productDescriptions: Locator;
  private readonly inventoryItems: Locator;
  private readonly sortSelect: Locator;
  readonly activeSortOption: Locator;
  private readonly header: SauceHeader;

  constructor(page: Page) {
    this.page = page;
    this.inventoryTitle = page.locator('[data-test="title"]');
    this.productNames = page.locator('[data-test="inventory-item-name"]');
    this.productPrices = page.locator('[data-test="inventory-item-price"]');
    this.productDescriptions = page.locator('[data-test="inventory-item-desc"]');
    this.inventoryItems = page.locator('[data-test="inventory-item"]');
    this.sortSelect = page.locator('[data-test="product-sort-container"]');
    this.activeSortOption = page.locator('[data-test="active-option"]');
    this.header = new SauceHeader(page);
  }

  async waitUntilLoaded(): Promise<void> {
    await this.inventoryTitle.waitFor({ state: "visible" });
  }

  async sortBy(option: ProductSortOption): Promise<void> {
    await this.sortSelect.selectOption(option);
  }

  async sortByLowToHigh(): Promise<void> {
    await this.sortBy("lohi");
  };
  
  async getProductNames(): Promise<string[]> {
    return this.productNames.allTextContents();
  }

  async getProductDescriptions(): Promise<string[]> {
    return this.productDescriptions.allTextContents();
  }

  async getActiveSortText(): Promise<string> {
    return this.activeSortOption.innerText();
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

  get cartBadge(): Locator {
    return this.header.cartBadge;
  }

  productCard(productName: string): Locator {
    return this.inventoryItems.filter({
      has: this.page.getByText(productName, { exact: true }),
    });
  }

  otherProductCards(productName: string): Locator {
    return this.inventoryItems.filter({
      hasNot: this.page.getByText(productName, { exact: true }),
    });
  }

  addToCartButton(productName: string): Locator {
    return this.page.locator(
      `[data-test="add-to-cart-${toProductSlug(productName)}"]`,
    );
  }

  removeButton(productName: string): Locator {
    return this.page.locator(
      `[data-test="remove-${toProductSlug(productName)}"]`,
    );
  }

  async getProductCardData(productName: string): Promise<ProductCardData> {
    const card = this.productCard(productName);
    return {
      name: await card.locator('[data-test="inventory-item-name"]').innerText(),
      description: await card
        .locator('[data-test="inventory-item-desc"]')
        .innerText(),
      price: await card.locator('[data-test="inventory-item-price"]').innerText(),
      imageSrc: await card.locator("img").getAttribute("src"),
    };
  }

  async openProductDetailById(productId: number): Promise<void> {
    await this.page.locator(`[data-test="item-${productId}-title-link"]`).click();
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
}
