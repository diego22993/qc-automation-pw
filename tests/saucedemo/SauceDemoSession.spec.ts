import { expect, test } from "../fixtures/saucedemo.fixture";

test(
  "cerrar sesión impide volver al inventario",
  { tag: ["@saucedemo", "@auth"] },
  async ({ page, sauceLoginPage, authenticatedInventoryPage }) => {
    await expect(page).toHaveURL(/\/inventory\.html$/);
    expect(await authenticatedInventoryPage.isCartBadgeVisible()).toBe(false);

    await sauceLoginPage.logout();
    expect(await sauceLoginPage.isUsernameVisible()).toBe(true);

    await authenticatedInventoryPage.openInventoryDirectly();
    await expect(page).toHaveURL(/\/$/);
    await expect.poll(() => sauceLoginPage.getErrorMessage()).toContain(
      "You can only access '/inventory.html' when you are logged in.",
    );
  },
);
