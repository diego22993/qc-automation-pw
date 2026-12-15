import { expect, test } from "../fixtures/saucedemo.fixture";
import { SauceCartPage } from "../../pages/saucedemo/SauceCartPage";
import { SauceCheckoutCompletePage } from "../../pages/saucedemo/SauceCheckoutComplete";
import { SauceCheckoutInformationPage } from "../../pages/saucedemo/SauceCheckoutInformationPage";
import { SauceCheckoutOverviewPage } from "../../pages/saucedemo/SauceCheckoutOverviewPage";
import { SauceInventoryPage } from "../../pages/saucedemo/SauceInventoryPage";
import { SauceProductDetailPage } from "../../pages/saucedemo/SauceProductDetailPage";
import { loadSauceDemoLoginScenarios } from "../../utils/saucedemo/loginScenarioProvider";
import { loadSauceDemoCheckoutScenarios } from "../../utils/saucedemo/checkoutScenarioProvider";

const validLoginScenario = loadSauceDemoLoginScenarios().find(
  (scenario) => scenario.expectedOutcome === "success",
);

if (!validLoginScenario) {
  throw new Error("No se encontró un escenario de login exitoso.");
}

test.describe(
  "SauceDemo - Carrito y checkout",
  { tag: ["@saucedemo", "@cart", "@checkout"] },
  () => {
    for (const scenario of loadSauceDemoCheckoutScenarios()) {
      test(
        `agrega productos al carrito (${scenario.scenario})`,
        { tag: "@cart" },
        async ({ page, sauceLoginPage }) => {
          const inventoryPage = new SauceInventoryPage(page);

          await test.step("Inicia sesión con credenciales válidas", async () => {
            await sauceLoginPage.login(
              validLoginScenario.username,
              validLoginScenario.password,
            );
            await sauceLoginPage.waitForInventoryPage();
          });

          await test.step("Agrega los productos del escenario", async () => {
            for (const product of scenario.products) {
              await inventoryPage.addProductToCart(product);
            }
            expect(await inventoryPage.getCartBadgeText()).toBe(
              String(scenario.products.length),
            );
          });

          await test.step("Verifica los productos en el carrito", async () => {
            await inventoryPage.openCart();
            const cartPage = new SauceCartPage(page);
            await cartPage.waitUntilLoaded();
            expect(await cartPage.getItemCount()).toBe(scenario.products.length);
            expect(await cartPage.getItemNames()).toEqual(scenario.products);
          });
        },
      );

      test(
        `elimina un producto del carrito (${scenario.scenario})`,
        { tag: "@cart" },
        async ({ page, sauceLoginPage }) => {
          const inventoryPage = new SauceInventoryPage(page);
          const cartPage = new SauceCartPage(page);

          await test.step("Inicia sesión y prepara el carrito", async () => {
            await sauceLoginPage.login(
              validLoginScenario.username,
              validLoginScenario.password,
            );
            await sauceLoginPage.waitForInventoryPage();
            for (const product of scenario.products) {
              await inventoryPage.addProductToCart(product);
            }
            await inventoryPage.openCart();
            await cartPage.waitUntilLoaded();
          });

          await test.step("Elimina el primer producto del carrito", async () => {
            await cartPage.removeProduct(scenario.products[0]);
          });

          await test.step("Verifica que solo queden los productos esperados", async () => {
            expect(await cartPage.getItemCount()).toBe(
              scenario.products.length - 1,
            );
            expect(await cartPage.getItemNames()).toEqual(
              scenario.products.slice(1),
            );
          });
        },
      );

      test(
        `alterna agregar y quitar un producto (${scenario.scenario})`,
        async ({ page, sauceLoginPage }) => {
          const inventoryPage = new SauceInventoryPage(page);
          const productDetailPage = new SauceProductDetailPage(page);

          await test.step("Inicia sesión y abre el detalle del producto", async () => {
            await sauceLoginPage.login(
              validLoginScenario.username,
              validLoginScenario.password,
            );
            await sauceLoginPage.waitForInventoryPage();
            await inventoryPage.openProductDetail(scenario.products[0]);
            await productDetailPage.waitUntilLoaded();
          });

          await test.step("Agrega el producto y verifica el botón de quitar", async () => {
            expect(await productDetailPage.isAddToCartButtonVisible()).toBe(true);
            await productDetailPage.toggleAddToCart();
            expect(await productDetailPage.isRemoveButtonVisible()).toBe(true);
          });

          await test.step("Quita el producto y verifica que el carrito quede vacío", async () => {
            await productDetailPage.toggleAddToCart();
            expect(await productDetailPage.isAddToCartButtonVisible()).toBe(true);
            expect(await inventoryPage.isCartBadgeVisible()).toBe(false);
          });
        },
      );

      test(
        `completa el checkout (${scenario.scenario})`,
        { tag: "@smoke" },
        async ({ page, sauceLoginPage }) => {
          const inventoryPage = new SauceInventoryPage(page);
          const cartPage = new SauceCartPage(page);
          const informationPage = new SauceCheckoutInformationPage(page);
          const overviewPage = new SauceCheckoutOverviewPage(page);
          const completePage = new SauceCheckoutCompletePage(page);

          await test.step("Inicia sesión y agrega los productos", async () => {
            await sauceLoginPage.login(
              validLoginScenario.username,
              validLoginScenario.password,
            );
            await sauceLoginPage.waitForInventoryPage();
            for (const product of scenario.products) {
              await inventoryPage.addProductToCart(product);
            }
            expect(await inventoryPage.getCartBadgeText()).toBe(
              String(scenario.products.length),
            );
          });

          await test.step("Verifica que el carrito contenga los productos elegidos", async () => {
            await inventoryPage.openCart();
            await expect(page).toHaveURL(/cart\.html/);
            await cartPage.waitUntilLoaded();
            expect(await cartPage.getItemCount()).toBe(scenario.products.length);
            expect(await cartPage.getItemNames()).toEqual(scenario.products);
          });

          await test.step("Completa los datos de envío", async () => {
            await cartPage.checkout();
            await informationPage.fillDataAndContinue(
              scenario.customer.firstName,
              scenario.customer.lastName,
              scenario.customer.postalCode,
            );
          });

          await test.step("Verifica el resumen y los importes del pedido", async () => {
            await expect(page).toHaveURL(/checkout-step-two\.html/);
            await overviewPage.waitUntilLoaded();
            expect(await overviewPage.getItemCount()).toBe(
              scenario.products.length,
            );
            expect(await overviewPage.getItemNames()).toEqual(scenario.products);
            expect(await overviewPage.getSubtotal()).toBe(
              scenario.expected.subtotal,
            );
            expect(await overviewPage.getTax()).toBe(scenario.expected.tax);
            expect(await overviewPage.getTotal()).toBe(scenario.expected.total);
          });

          await test.step("Finaliza el pedido y verifica la confirmación", async () => {
            await overviewPage.finish();
            await expect(page).toHaveURL(/checkout-complete\.html/);
            await expect
              .poll(() => completePage.getCompleteHeaderText())
              .toBe(scenario.expected.confirmation);
          });
        },
      );
    }
  },
);
