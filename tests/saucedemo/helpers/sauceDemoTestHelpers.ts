import { type Page } from "@playwright/test";
import { SauceLoginPage } from "../../../pages/saucedemo/SauceLoginPage";
import { SauceInventoryPage } from "../../../pages/saucedemo/SauceInventoryPage";

// Prepara la sesión: login con standard_user y devuelve el InventoryPage listo.
export async function loginToInventory(page: Page): Promise<SauceInventoryPage> {
  const loginPage = new SauceLoginPage(page);
  await loginPage.goto();
  await loginPage.login("standard_user", "secret_sauce");
  await loginPage.getInventoryPageVisible(); // valida URL inventory + título Products
  return new SauceInventoryPage(page);
}