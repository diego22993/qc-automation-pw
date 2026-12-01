import { expect, test as base } from "@playwright/test";
import { SauceInventoryPage } from "../pages/saucedemo/SauceInventoryPage";
import { SauceLoginPage } from "../pages/saucedemo/SauceLoginPage";

type SauceDemoFixtures = {
  inventoryPage: SauceInventoryPage;
};

/** Abre SauceDemo e inicia sesión con el usuario estándar antes del test. */
export const test = base.extend<SauceDemoFixtures>({
  inventoryPage: async ({ page }, use) => {
    const loginPage = new SauceLoginPage(page);
    await loginPage.goto();
    await loginPage.login("standard_user", "secret_sauce");
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(page.getByText("Products", { exact: true })).toBeVisible();

    await use(new SauceInventoryPage(page));
  },
});

export { expect };
