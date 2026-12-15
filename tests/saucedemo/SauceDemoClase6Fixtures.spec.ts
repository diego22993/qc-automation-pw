/**
 * Clase 6 - Arquitectura modular con custom fixtures.
 *
 * Comparado con SauceDemoClase4Test.spec.ts:
 * - No hay `new XxxPage(page)`: los Page Objects llegan como fixtures.
 * - No hay `beforeEach` ni `loginTo()`: pedir `loggedInPage` ya deja la sesión iniciada.
 * - Las credenciales salen de config/saucedemo.config.ts.
 */
import { expect, SAUCE_USERS, test } from "../../fixtures";

test.describe(
  "SauceDemo - Clase 6 con custom fixtures",
  { tag: ["@saucedemo-clase6", "@regression"] },
  () => {
    test.describe("Autenticación", { tag: "@auth" }, () => {
      test(
        "El fixture loggedInPage deja la sesión iniciada en el inventario",
        { tag: "@smoke" },
        async ({ loggedInPage, page }) => {
          await expect(page).toHaveURL(/inventory\.html/);
          expect(await loggedInPage.getProductNames()).toHaveLength(6);
        },
      );

      test("Rechazar al usuario bloqueado (sin loggedInPage)", async ({
        loginPage,
      }) => {
        // Este test NO pide loggedInPage, así que no se ejecuta el login automático.
        await loginPage.goto();
        await loginPage.login(
          SAUCE_USERS.lockedOut.username,
          SAUCE_USERS.lockedOut.password,
        );
        expect(await loginPage.getErrorMessage()).toContain(
          "Sorry, this user has been locked out",
        );
      });

      test("Cerrar sesión e impedir el acceso directo al inventario", async ({
        loggedInPage,
        loginPage,
      }) => {
        await test.step("Paso 1: Cerrar sesión desde el menú", async () => {
          await loggedInPage.header.logout();
          expect(await loginPage.isLoginButtonVisible()).toBeTruthy();
        });

        await test.step("Paso 2: El inventario requiere autenticación", async () => {
          await loggedInPage.openInventoryDirectly();
          expect(await loginPage.isUsernameVisible()).toBeTruthy();
        });
      });
    });

    test.describe("Inventario", { tag: "@inventory" }, () => {
      test("Ordenar productos por precio", async ({ loggedInPage }) => {
        await loggedInPage.orderByPrice("lohi", "$7.99");
        expect(await loggedInPage.getProductPrices()).toEqual([
          "$7.99",
          "$9.99",
          "$15.99",
          "$15.99",
          "$29.99",
          "$49.99",
        ]);
      });

      test("Abrir el detalle de un producto y regresar", async ({
        loggedInPage,
        productDetailPage,
        page,
      }) => {
        await loggedInPage.openProductDetail("Sauce Labs Backpack");
        expect(await productDetailPage.validateUrl()).toBeTruthy();
        expect(await productDetailPage.isProductNameVisible()).toBeTruthy();
        await productDetailPage.goBackToProducts();
        await expect(page).toHaveURL(/inventory\.html/);
      });
    });

    test.describe("Carrito", { tag: "@cart" }, () => {
      test("Agregar y quitar productos del carrito", async ({
        loggedInPage,
        cartPage,
      }) => {
        await test.step("Paso 1: Agregar Sauce Labs Backpack", async () => {
          await loggedInPage.addProductToCart("Sauce Labs Backpack");
          await expect
            .poll(() => loggedInPage.header.getCartBadgeText())
            .toBe("1");
        });

        await test.step("Paso 2: Verificar el producto en el carrito", async () => {
          await loggedInPage.header.openCart();
          await expect
            .poll(() => cartPage.getItemNames())
            .toEqual(["Sauce Labs Backpack"]);
        });

        await test.step("Paso 3: Quitar el producto", async () => {
          await cartPage.removeProduct("Sauce Labs Backpack");
          await expect.poll(() => cartPage.getItemCount()).toBe(0);
          await expect.poll(() => cartPage.header.isCartBadgeVisible()).toBe(false);
        });
      });
    });

    test.describe("Checkout", { tag: "@checkout" }, () => {
      test(
        "Completar la compra de dos productos",
        { tag: "@smoke" },
        async ({
          page,
          loggedInPage,
          cartPage,
          checkoutInformationPage,
          checkoutOverviewPage,
          checkoutCompletePage,
        }) => {
          await test.step("Paso 1: Agregar dos productos y abrir el carrito", async () => {
            await loggedInPage.addProductToCart("Sauce Labs Backpack");
            await loggedInPage.addProductToCart("Sauce Labs Bike Light");
            await loggedInPage.header.openCart();
            await expect.poll(() => cartPage.getItemCount()).toBe(2);
          });

          await test.step("Paso 2: Completar los datos del comprador", async () => {
            await cartPage.checkout();
            await checkoutInformationPage.fillData("Ada", "Lovelace", "12345");
            await expect(page).toHaveURL(/checkout-step-two\.html/);
          });

          await test.step("Paso 3: Verificar totales", async () => {
            expect(await checkoutOverviewPage.getSubtotal()).toBe("Item total: $39.98");
            expect(await checkoutOverviewPage.getTax()).toBe("Tax: $3.20");
            expect(await checkoutOverviewPage.getTotal()).toBe("Total: $43.18");
          });

          await test.step("Paso 4: Finalizar y validar la confirmación", async () => {
            await checkoutOverviewPage.finish();
            expect(await checkoutCompletePage.getCompleteHeaderText()).toBe(
              "Thank you for your order!",
            );
          });
        },
      );

      // Data-driven: un test por campo obligatorio, todos con login vía fixture.
      const missingFields = [
        { field: "First Name", firstName: "", lastName: "Lovelace", postalCode: "12345", error: "Error: First Name is required" },
        { field: "Last Name", firstName: "Ada", lastName: "", postalCode: "12345", error: "Error: Last Name is required" },
        { field: "Postal Code", firstName: "Ada", lastName: "Lovelace", postalCode: "", error: "Error: Postal Code is required" },
      ];

      for (const { field, firstName, lastName, postalCode, error } of missingFields) {
        test(`Validar checkout sin ${field}`, async ({
          page,
          loggedInPage,
          cartPage,
          checkoutInformationPage,
        }) => {
          await loggedInPage.addProductToCart("Sauce Labs Backpack");
          await loggedInPage.header.openCart();
          await cartPage.checkout();
          await checkoutInformationPage.fillData(firstName, lastName, postalCode);
          expect(await checkoutInformationPage.getErrorMessage()).toBe(error);
          await expect(page).toHaveURL(/checkout-step-one\.html/);
        });
      }
    });

    // La opción `sauceUser` cambia el usuario del fixture para todo este bloque.
    test.describe("Otro usuario vía test.use", { tag: "@user-option" }, () => {
      test.use({ sauceUser: SAUCE_USERS.problem });

      test("problem_user también inicia sesión con el mismo fixture", async ({
        loggedInPage,
        page,
      }) => {
        await expect(page).toHaveURL(/inventory\.html/);
        expect(await loggedInPage.getProductNames()).toHaveLength(6);
      });
    });
  },
);
