import { test as base, expect } from "@playwright/test";
import { SauceLoginPage } from "../../pages/saucedemo/SauceLoginPage";
import { SauceInventoryPage } from "../../pages/saucedemo/SauceInventoryPage";
import { loadSauceDemoLoginScenarios } from "../../utils/saucedemo/loginScenarioProvider";

type SauceDemoFixtures = {
  sauceLoginPage: SauceLoginPage;
  authenticatedInventoryPage: SauceInventoryPage;
};

type SauceDemoLoginFixtures = {
  sauceLoginPage: SauceLoginPage;
};

export const test = base.extend<SauceDemoFixtures>({
  sauceLoginPage: async ({ page }, use) => {
    const sauceLoginPage = new SauceLoginPage(page);
    await sauceLoginPage.goto();
    await use(sauceLoginPage);
  },
  authenticatedInventoryPage: async ({ page, sauceLoginPage }, use) => {
    const validLoginScenario = loadSauceDemoLoginScenarios().find(
      (scenario) => scenario.expectedOutcome === "success",
    );

    if (!validLoginScenario) {
      throw new Error("No se encontró un escenario de login exitoso.");
    }

    await Promise.all([
      sauceLoginPage.waitForInventoryPage(),
      sauceLoginPage.login(
        validLoginScenario.username,
        validLoginScenario.password,
      ),
    ]);

    const inventoryPage = new SauceInventoryPage(page);
    await inventoryPage.waitUntilLoaded();
    await use(inventoryPage);
  },
});


export const testCheckout = base.extend<SauceDemoLoginFixtures>({
  sauceLoginPage: async ({ page }, use) => {
    const sauceLoginPage = new SauceLoginPage(page);
    await sauceLoginPage.goto();
    await use(sauceLoginPage);
  },
});
export { expect };
