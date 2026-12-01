import { expect, test } from "../../fixtures/saucedemo.fixture";

test.describe("SauceDemo - Login con custom fixture", { tag: ["@saucedemo", "@auth", "@smoke"] }, () => {
  test("inicia sesión y muestra el inventario", async ({ inventoryPage }) => {
    await expect(inventoryPage.getProductNames()).resolves.toHaveLength(6);
  });
});
