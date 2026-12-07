import { test as base, expect } from "@playwright/test";
import { SauceLoginPage } from "../../pages/saucedemo/SauceLoginPage";
import { SauceInventoryPage } from "../../pages/saucedemo/SauceInventoryPage";
import { loadSauceDemoLoginScenarios } from "../../utils/saucedemo/loginScenarioProvider";

type SauceDemoFixtures = {
  sauceLoginPage: SauceLoginPage;
  authenticatedInventoryPage: SauceInventoryPage;
};

export const test = base.extend<SauceDemoFixtures>({
  sauceLoginPage: async ({ page }, use) => {
    const sauceLoginPage = new SauceLoginPage(page);
    await sauceLoginPage.goto();
    await use(sauceLoginPage);
  },
  // Test scope: each consumer gets its own browser context and clean cart.
  authenticatedInventoryPage: async ({ sauceLoginPage }, use) => {
    const user = loadSauceDemoLoginScenarios().find(
      (scenario) => scenario.expectedOutcome === "success",
    );
    if (!user) {
      throw new Error("No se encontró un escenario de login exitoso para la fixture.");
    }

    const inventoryPage = await base.step("Fixture: iniciar sesión en SauceDemo", async () => {
      await sauceLoginPage.login(user.username, user.password);
      return sauceLoginPage.goToInventoryPage();
    });
    await use(inventoryPage);
  },
});

export { expect };
