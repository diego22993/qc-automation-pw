import { Locator, Page } from "@playwright/test";
import { SauceHeader } from "./SauceHeader";

export class SauceProductDetailPage {
  private readonly page: Page;
  readonly productImage: Locator;
  readonly productName: Locator;
  readonly productDescription: Locator;
  readonly productPrice: Locator;
  private readonly addToCartButton: Locator;
  private readonly removeFromCartButton: Locator;
  private readonly btnBackToProducts: Locator;
  private readonly header: SauceHeader;

  constructor(page: Page) {
    this.page = page;
    this.addToCartButton = page.getByRole("button", {
      name: "Add to cart",
      exact: true,
    });
    this.removeFromCartButton = page.getByRole("button", {
      name: "Remove",
      exact: true,
    });
    this.productName = page.locator(".inventory_details_name");
    this.productDescription = page.locator('[data-test="inventory-item-desc"]');
    this.productPrice = page.locator(".inventory_details_price");
    this.productImage = page.locator('[data-test="inventory-item"] img');
    this.btnBackToProducts = page.locator('[data-test="back-to-products"]');
    this.header = new SauceHeader(page);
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

  //Comprueba si la imagen cargó correctamente.
  //Devuelve true si la imagen está cargada, false si no lo está.
  async isProductImageLoaded(): Promise<boolean> {
    return this.productImage.evaluate(
      //img.complete es true cuando el navegador terminó de procesar la imagen
      //img.naturalWidth > 0: naturalWidth es el ancho real del archivo de imagen. Vale 0 si está rota.
      (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
    );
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
