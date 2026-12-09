import { expect, test } from "../fixtures/saucedemo.fixture";
import { loadSauceDemoLoginScenarios } from "../../utils/saucedemo/loginScenarioProvider";

test.describe(
  "SauceDemo - Fixture de login",
  { tag: ["@saucedemo", "@auth"] },
  () => {
    for (const scenario of loadSauceDemoLoginScenarios()) {
      const isSuccessfulLogin = scenario.expectedOutcome === "success";
      const testTitle = isSuccessfulLogin
        ? `Iniciar sesión con credenciales válidas (${scenario.username})`
        : `Validar error de login (${scenario.scenario})`;

      test(
        testTitle,
        isSuccessfulLogin ? { tag: "@smoke" } : {},
        async ({ sauceLoginPage }) => {
          if (isSuccessfulLogin) {
            await test.step("Inicia sesión con credenciales válidas", async () => {
              await sauceLoginPage.login(scenario.username, scenario.password);
              await sauceLoginPage.waitForInventoryPage();
            });
            return;
          }

          await test.step("Envía credenciales inválidas", async () => {
            await sauceLoginPage.login(scenario.username, scenario.password);
          });
          await test.step("Verifica el mensaje de error esperado", async () => {
            await expect
              .poll(() => sauceLoginPage.getErrorMessage())
              .toContain(scenario.expectedError);
          });
        },
      );
    }
  },
);