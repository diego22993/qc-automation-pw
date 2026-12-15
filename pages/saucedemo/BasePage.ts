import { Page } from "@playwright/test";
import { SauceHeaderComponent } from "./components/SauceHeaderComponent";

/**
 * Clase base de los Page Objects de SauceDemo.
 * Centraliza la instancia `page`, la navegación relativa a `baseURL`
 * y el componente de cabecera común a las pantallas autenticadas.
 */
export abstract class BasePage {
  protected readonly page: Page;
  readonly header: SauceHeaderComponent;

  constructor(page: Page) {
    this.page = page;
    this.header = new SauceHeaderComponent(page);
  }

  /** Navega a una ruta relativa; Playwright la resuelve contra `baseURL`. */
  protected async navigate(path: string) {
    await this.page.goto(path);
  }

  url() {
    return this.page.url();
  }
}
