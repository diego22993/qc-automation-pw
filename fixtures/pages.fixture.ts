import { test as base } from "@playwright/test";
import { SauceCartPage } from "../pages/saucedemo/SauceCartPage";
import { SauceCheckoutCompletePage } from "../pages/saucedemo/SauceCheckoutComplete";
import { SauceCheckoutInformationPage } from "../pages/saucedemo/SauceCheckoutInformationPage";
import { SauceCheckoutOverviewPage } from "../pages/saucedemo/SauceCheckoutOverviewPage";
import { SauceInventoryPage } from "../pages/saucedemo/SauceInventoryPage";
import { SauceLoginPage } from "../pages/saucedemo/SauceLoginPage";
import { SauceProductDetailPage } from "../pages/saucedemo/SauceProductDetailPage";

/**
 * Capa 1: un fixture por Page Object.
 * Los tests piden solo lo que usan (`{ cartPage }`) y Playwright crea
 * la instancia con la `page` del test; no hace falta escribir `new` en los specs.
 */
export type SaucePages = {
  loginPage: SauceLoginPage;
  inventoryPage: SauceInventoryPage;
  productDetailPage: SauceProductDetailPage;
  cartPage: SauceCartPage;
  checkoutInformationPage: SauceCheckoutInformationPage;
  checkoutOverviewPage: SauceCheckoutOverviewPage;
  checkoutCompletePage: SauceCheckoutCompletePage;
};

export const test = base.extend<SaucePages>({
  loginPage: async ({ page }, use) => {
    await use(new SauceLoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new SauceInventoryPage(page));
  },
  productDetailPage: async ({ page }, use) => {
    await use(new SauceProductDetailPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new SauceCartPage(page));
  },
  checkoutInformationPage: async ({ page }, use) => {
    await use(new SauceCheckoutInformationPage(page));
  },
  checkoutOverviewPage: async ({ page }, use) => {
    await use(new SauceCheckoutOverviewPage(page));
  },
  checkoutCompletePage: async ({ page }, use) => {
    await use(new SauceCheckoutCompletePage(page));
  },
});
