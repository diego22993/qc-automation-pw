import { Page, TestInfo } from "@playwright/test";
import { expect, test } from "../fixtures/saucedemo.fixture";
import {
  ProductSortOption,
  SauceInventoryPage,
} from "../../pages/saucedemo/SauceInventoryPage";
import { SauceProductDetailPage } from "../../pages/saucedemo/SauceProductDetailPage";
import { SauceCartPage } from "../../pages/saucedemo/SauceCartPage";
import { SauceCheckoutInformationPage } from "../../pages/saucedemo/SauceCheckoutInformationPage";
import { SauceCheckoutOverviewPage } from "../../pages/saucedemo/SauceCheckoutOverviewPage";
import {
  InventoryProduct,
  getInventoryProducts,
  parsePrice,
} from "../../utils/saucedemo/inventoryProducts";
import { loadSauceDemoProducts } from "../../utils/saucedemo/productProvider";
import { loadSauceDemoCheckoutScenarios } from "../../utils/saucedemo/checkoutScenarioProvider";

// Datos de prueba leídos de /data (no se escriben a mano en el spec).
const PRODUCTS = loadSauceDemoProducts();
const [CHECKOUT_SCENARIO] = loadSauceDemoCheckoutScenarios();

if (PRODUCTS.length < 2) {
  throw new Error("data/saucedemo-products.json debe tener al menos 2 productos.");
}
if (!CHECKOUT_SCENARIO) {
  throw new Error("data/saucedemo-checkout-scenarios.json no tiene escenarios.");
}

// Adjunta al reporte HTML un screenshot de la página y los datos comparados en JSON.
async function attachEvidence(
  page: Page,
  testInfo: TestInfo,
  name: string,
  data: unknown,
): Promise<void> {
  await testInfo.attach(`${name} - screenshot`, {
    body: await page.screenshot({ fullPage: true }),
    contentType: "image/png",
  });
  await testInfo.attach(`${name} - datos comparados`, {
    body: JSON.stringify(data, null, 2),
    contentType: "application/json",
  });
}

// Casos de ordenamiento del CP-04: opción del select, texto visible y criterio esperado.
type SortCase = {
  option: ProductSortOption;
  label: string;
  compare: (a: InventoryProduct, b: InventoryProduct) => number;
  // Qué campo define el orden ("name" o "price").
  field: "name" | "price";
};

const SORT_CASES: SortCase[] = [
  {
    option: "az",
    label: "Name (A to Z)",
    field: "name",
    compare: (a, b) => a.name.localeCompare(b.name),
  },
  {
    option: "za",
    label: "Name (Z to A)",
    field: "name",
    compare: (a, b) => b.name.localeCompare(a.name),
  },
  {
    option: "lohi",
    label: "Price (low to high)",
    field: "price",
    compare: (a, b) => parsePrice(a.price) - parsePrice(b.price),
  },
  {
    option: "hilo",
    label: "Price (high to low)",
    field: "price",
    compare: (a, b) => parsePrice(b.price) - parsePrice(a.price),
  },
];

test.describe(
  "SauceDemo - Inventario y checkout (Clase 8 - Oliva)",
  { tag: ["@saucedemo", "@inventario", "@clase8"] },
  () => {
    // Precondición de todos los tests: el fixture authenticatedInventoryPage
    // inicia sesión con standard_user y deja el inventario cargado.
    // Cada test arranca con una sesión nueva (carrito vacío), por lo que es independiente.

    test("CP-01 - los datos de cada card coinciden con su página de detalle", async ({
      page,
      authenticatedInventoryPage: inventory,
    }, testInfo) => {
      const detail = new SauceProductDetailPage(page);
      const comparisons: Array<{
        card: InventoryProduct;
        detalle: InventoryProduct;
      }> = [];

      const cards = await test.step("1. Leer todas las cards del inventario", async () => {
        const products = await getInventoryProducts(inventory);
        expect(products.length).toBe(PRODUCTS.length);
        return products;
      });

      // index = posición de la card en el inventario (0 = primera card).
      for (let index = 0; index < cards.length; index++) {
        const card = cards[index];

        await test.step(`${index + 2}. Comparar card vs detalle: ${card.name}`, async () => {
          await inventory.openProductDetail(card.name);
          await detail.waitUntilLoaded();
          await expect(page).toHaveURL(/inventory-item\.html/);

          const detalle: InventoryProduct = {
            name: (await detail.productName.innerText()).trim(),
            description: (await detail.productDescription.innerText()).trim(),
            price: (await detail.productPrice.innerText()).trim(),
          };
          comparisons.push({ card, detalle });

          expect(detalle.name).toBe(card.name);
          expect(detalle.description).toBe(card.description);
          expect(parsePrice(detalle.price)).toBe(parsePrice(card.price));

          await detail.goBackToProducts();
          await inventory.waitUntilLoaded();
        });
      }

      await test.step(`${cards.length + 2}. Adjuntar evidencia`, async () => {
        await attachEvidence(page, testInfo, "CP-01", comparisons);
      });
    });

    test("CP-02 - agregar al carrito desde el inventario cambia el botón y el badge", async ({
      page,
      authenticatedInventoryPage: inventory,
    }, testInfo) => {
      const [first, second] = PRODUCTS;
      const evidence: Record<string, unknown> = {};

      await test.step("1. Verificar estado inicial: botón 'Add to cart' y sin badge", async () => {
        await expect(inventory.addToCartButton(first.name)).toHaveText("Add to cart");
        await expect(inventory.cartBadge).toBeHidden();
        evidence.inicial = { boton: "Add to cart", badge: "oculto (0)" };
      });

      await test.step(`2. Agregar "${first.name}" y validar Remove + badge = 1`, async () => {
        await inventory.addToCartButton(first.name).click();
        await expect(inventory.removeButton(first.name)).toHaveText("Remove");
        await expect(inventory.cartBadge).toHaveText("1");
        evidence.primerProducto = {
          producto: first.name,
          boton: await inventory.removeButton(first.name).innerText(),
          badge: await inventory.getCartBadgeText(),
        };
      });

      await test.step(`3. Agregar "${second.name}" y validar badge = 2`, async () => {
        await inventory.addToCartButton(second.name).click();
        await expect(inventory.removeButton(second.name)).toHaveText("Remove");
        await expect(inventory.cartBadge).toHaveText("2");
        evidence.segundoProducto = {
          producto: second.name,
          boton: await inventory.removeButton(second.name).innerText(),
          badge: await inventory.getCartBadgeText(),
        };
      });

      await test.step("4. Adjuntar evidencia", async () => {
        await attachEvidence(page, testInfo, "CP-02", evidence);
      });
    });

    test("CP-03 - agregar al carrito desde la página de detalle", async ({
      page,
      authenticatedInventoryPage: inventory,
    }, testInfo) => {
      const product = PRODUCTS[0];
      const detail = new SauceProductDetailPage(page);
      const cart = new SauceCartPage(page);

      await test.step(`1. Abrir el detalle de "${product.name}"`, async () => {
        await expect(inventory.cartBadge).toBeHidden();
        await inventory.openProductDetail(product.name);
        await detail.waitUntilLoaded();
        await expect(detail.productName).toHaveText(product.name);
      });

      await test.step("2. Agregar al carrito y validar badge = 1", async () => {
        await detail.addToCart();
        await expect(detail.removeFromCartButton).toHaveText("Remove");
        await expect(detail.cartBadge).toHaveText("1");
      });

      await test.step("3. Abrir el carrito y validar producto y precio", async () => {
        await detail.goToShoppingCart();
        await cart.waitUntilLoaded();
        expect(await cart.getItemNames()).toEqual([product.name]);
        await expect(cart.getItemPrice(product.name)).toHaveText(product.price);
      });

      await test.step("4. Adjuntar evidencia", async () => {
        await attachEvidence(page, testInfo, "CP-03", {
          esperado: { nombre: product.name, precio: product.price, badge: "1" },
          obtenido: {
            nombres: await cart.getItemNames(),
            precio: await cart.getItemPrice(product.name).innerText(),
            badge: await cart.getCartBadgeText(),
          },
        });
      });
    });

    // Un test independiente por cada opción de ordenamiento.
    for (const sortCase of SORT_CASES) {
      test(`CP-04 - ordenar por ${sortCase.label}`, async ({
        page,
        authenticatedInventoryPage: inventory,
      }, testInfo) => {
        const before = await test.step("1. Leer las cards antes de ordenar", async () =>
          getInventoryProducts(inventory),
        );

        await test.step(`2. Seleccionar "${sortCase.label}"`, async () => {
          await inventory.sortBy(sortCase.option);
          expect(await inventory.getActiveSortText()).toBe(sortCase.label);
        });

        const after = await test.step("3. Leer TODAS las cards después de ordenar", async () => {
          const products = await getInventoryProducts(inventory);
          expect(products).toHaveLength(before.length);
          return products;
        });

        const expected = [...before].sort(sortCase.compare);

        await test.step("4. Validar el orden de todas las cards", async () => {
          // Mismos productos, sin perder ni duplicar ninguno.
          expect(after.map((p) => p.name).sort()).toEqual(
            before.map((p) => p.name).sort(),
          );

          if (sortCase.field === "name") {
            expect(after.map((p) => p.name)).toEqual(expected.map((p) => p.name));
          } else {
            // Para precios se compara la lista numérica ("$" y espacios ya limpios),
            // porque dos productos con el mismo precio pueden aparecer en cualquier orden.
            expect(after.map((p) => parsePrice(p.price))).toEqual(
              expected.map((p) => parsePrice(p.price)),
            );
          }

          // index = posición de la card en pantalla; se compara con la card siguiente.
          for (let index = 0; index < after.length - 1; index++) {
            expect(sortCase.compare(after[index], after[index + 1])).toBeLessThanOrEqual(0);
          }
        });

        await test.step("5. Adjuntar evidencia", async () => {
          await attachEvidence(page, testInfo, `CP-04 ${sortCase.label}`, {
            orden: sortCase.label,
            esperado: expected.map((p) => ({ name: p.name, price: p.price })),
            obtenido: after.map((p) => ({ name: p.name, price: p.price })),
          });
        });
      });
    }

    test(
      `CP-05 - checkout overview: productos, cantidades e importes (${CHECKOUT_SCENARIO.scenario})`,
      { tag: "@checkout" },
      async ({ page, authenticatedInventoryPage: inventory }, testInfo) => {
        const scenario = CHECKOUT_SCENARIO;
        const cart = new SauceCartPage(page);
        const information = new SauceCheckoutInformationPage(page);
        const overview = new SauceCheckoutOverviewPage(page);

        await test.step("1. Agregar los productos del escenario al carrito", async () => {
          for (const product of scenario.products) {
            await inventory.addProductToCart(product);
          }
          await expect(inventory.cartBadge).toHaveText(String(scenario.products.length));
        });

        await test.step("2. Ir al carrito e iniciar el checkout", async () => {
          await inventory.openCart();
          await cart.waitUntilLoaded();
          expect(await cart.getItemNames()).toEqual(scenario.products);
          await cart.checkout();
        });

        await test.step("3. Completar los datos del cliente y continuar", async () => {
          await information.fillDataAndContinue(
            scenario.customer.firstName,
            scenario.customer.lastName,
            scenario.customer.postalCode,
          );
          await overview.waitUntilLoaded();
          await expect(page).toHaveURL(/checkout-step-two\.html/);
        });

        const names = await overview.getItemNames();
        const quantities = await overview.getItemQuantities();
        const prices = await overview.getItemPrices();

        await test.step("4. Validar nombres y cantidades", async () => {
          expect(names).toEqual(scenario.products);
          expect(quantities).toHaveLength(scenario.products.length);

          // index = posición del artículo en el resumen; cada producto se agregó una vez.
          for (let index = 0; index < quantities.length; index++) {
            expect(quantities[index].trim()).toBe("1");
          }
        });

        const subtotal = await overview.getSubtotal();
        const tax = await overview.getTax();
        const total = await overview.getTotal();

        await test.step("5. Validar subtotal, tax y total contra el escenario JSON", async () => {
          expect(subtotal).toBe(scenario.expected.subtotal);
          expect(tax).toBe(scenario.expected.tax);
          expect(total).toBe(scenario.expected.total);
        });

        const calculatedSubtotal = await test.step(
          "6. Recalcular el subtotal sumando los precios de los artículos",
          async () => {
            let sum = 0;
            // index = posición del artículo en el resumen (precio x cantidad).
            for (let index = 0; index < prices.length; index++) {
              sum += parsePrice(prices[index]) * Number(quantities[index]);
            }
            const rounded = Math.round(sum * 100) / 100;
            expect(rounded).toBe(parsePrice(subtotal.replace("Item total:", "")));
            // subtotal + tax = total (redondeado a centavos).
            const expectedTotal =
              Math.round(
                (parsePrice(subtotal.replace("Item total:", "")) +
                  parsePrice(tax.replace("Tax:", ""))) *
                  100,
              ) / 100;
            expect(expectedTotal).toBe(parsePrice(total.replace("Total:", "")));
            return rounded;
          },
        );

        await test.step("7. Adjuntar evidencia (sin presionar Finish: no hay pago)", async () => {
          await attachEvidence(page, testInfo, "CP-05", {
            escenario: scenario.scenario,
            esperado: {
              productos: scenario.products,
              cantidades: scenario.products.map(() => "1"),
              ...scenario.expected,
            },
            obtenido: {
              productos: names,
              cantidades: quantities,
              precios: prices,
              subtotal,
              tax,
              total,
              subtotalCalculado: calculatedSubtotal,
            },
          });
        });
      },
    );
  },
);
