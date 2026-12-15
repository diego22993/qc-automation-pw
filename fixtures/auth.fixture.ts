import { expect } from "@playwright/test";
import { SAUCE_USERS, SauceCredentials } from "../config/saucedemo.config";
import { SauceInventoryPage } from "../pages/saucedemo/SauceInventoryPage";
import { test as pagesTest } from "./pages.fixture";

/**
 * Capa 2: fixture de autenticación para SauceDemo.
 *
 * - `sauceUser` es una OPCIÓN: por defecto es standard_user, y cada describe
 *   puede cambiarla con `test.use({ sauceUser: SAUCE_USERS.problem })`.
 * - `loggedInPage` hace el login antes del test y entrega el inventario listo.
 *   Basta con pedirlo en la firma del test: `async ({ loggedInPage }) => { ... }`.
 *   Reemplaza los `beforeEach` y helpers `loginTo()` repetidos en cada spec.
 */
type AuthOptions = {
  sauceUser: SauceCredentials;
};

type AuthFixtures = {
  loggedInPage: SauceInventoryPage;
};

export const test = pagesTest.extend<AuthOptions & AuthFixtures>({
  sauceUser: [SAUCE_USERS.standard, { option: true }],

  loggedInPage: async ({ page, loginPage, inventoryPage, sauceUser }, use) => {
    // Setup: se ejecuta antes del cuerpo del test.
    await pagesTest.step(
      `Preparación: iniciar sesión como ${sauceUser.username}`,
      async () => {
        await loginPage.goto();
        await loginPage.login(sauceUser.username, sauceUser.password);
        await expect(page, "El login debería redirigir al inventario").toHaveURL(
          /inventory\.html/,
        );
      },
      { box: true },
    );

    // Entrega el inventario autenticado al test.
    await use(inventoryPage);

    // Teardown: no hace falta cerrar sesión; cada test usa un contexto de navegador nuevo.
  },
});
