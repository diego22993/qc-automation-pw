import { expect, test } from "../fixtures/saucedemo.fixture";
import { SauceInventoryPage } from "../../pages/saucedemo/SauceInventoryPage";
import { SauceProductDetailPage } from "../../pages/saucedemo/SauceProductDetailPage";
import { SauceCartPage } from "../../pages/saucedemo/SauceCartPage";
import { loadSauceDemoProducts } from "../../utils/saucedemo/productProvider";

const PRODUCTS = loadSauceDemoProducts();
const BACKPACK = PRODUCTS.find((product) => product.name === "Sauce Labs Backpack");

if (!BACKPACK) {
  throw new Error("Falta Sauce Labs Backpack en data/saucedemo-products.json.");
}

const toNumber = (price: string): number => Number(price.replace("$", ""));



// Lee los nombres y precios del inventario y los combina en una lista de objetos.
async function getInventoryProducts(
  inventoryPage: SauceInventoryPage,
): Promise<{ name: string; price: number }[]> {
  const listadoNombres = await inventoryPage.getProductNames();
  const listadoPrecios = await inventoryPage.getProductPrices();

  expect(listadoNombres).toHaveLength(listadoPrecios.length);

  const products = listadoNombres.map((name, index) => ({
    name,
    price: Number(listadoPrecios[index].replace("$", "")),
  }));

  expect(products).toHaveLength(listadoNombres.length);
  console.log(
    `Conteos del inventario: títulos=${listadoNombres.length}, precios=${listadoPrecios.length}, productos=${products.length}`,
  );

  return products;
}


test.describe(
  "SauceDemo - Inventario",
  { tag: ["@saucedemo", "@inventory"] },
  () => {
    test(
      "muestra productos en el inventario",
      async ({ page, authenticatedInventoryPage }) => {
        await authenticatedInventoryPage.waitUntilLoaded();
        await expect(page).toHaveURL(/inventory\.html/);
        await expect(page.locator(".inventory_item").first()).toBeVisible();

        const inventoryProducts = await getInventoryProducts(authenticatedInventoryPage);
        console.log("Productos del inventario:", inventoryProducts);
        await expect(page.locator(".inventory_item")).toHaveCount(
          inventoryProducts.length,
        );
        expect(inventoryProducts.length).toBeGreaterThan(0);
        expect(
          inventoryProducts.every(
            ({ name, price }) => name.trim().length > 0 && Number.isFinite(price),
          ),
        ).toBe(true);
      },
    );

    test(
      "ordena productos por nombre de A a Z",
      async ({ authenticatedInventoryPage }) => {
        console.log("Ejecutando: ordena productos por nombre de A a Z");

        const expectedNames = (await authenticatedInventoryPage.getProductNames())
          .sort((a, b) => a.localeCompare(b));
        console.log("Orden esperado (A-Z):", expectedNames);

        await authenticatedInventoryPage.sortBy("az");

        await expect
          .poll(() => authenticatedInventoryPage.getProductNames())
          .toEqual(expectedNames);
        console.log(
          "Nombres en pantalla (A-Z):",
          await authenticatedInventoryPage.getProductNames(),
        );
      },
    );

    test(
      "ordena productos por nombre de Z a A",
      async ({ authenticatedInventoryPage }) => {
        console.log("Ejecutando: ordena productos por nombre de Z a A");

        const expectedNames = (await authenticatedInventoryPage.getProductNames())
          .sort((a, b) => b.localeCompare(a));
        console.log("Orden esperado (Z-A):", expectedNames);

        await authenticatedInventoryPage.sortBy("za");

        await expect
          .poll(() => authenticatedInventoryPage.getProductNames())
          .toEqual(expectedNames);
        console.log(
          "Nombres en pantalla (Z-A):",
          await authenticatedInventoryPage.getProductNames(),
        );
      },
    );

    test(
      "ordena productos por precio de menor a mayor",
      async ({ authenticatedInventoryPage }) => {
        console.log("Ejecutando: ordena productos por precio de menor a mayor");

        const expectedPrices = (await authenticatedInventoryPage.getProductPrices())
          .map((price) => Number(price.replace("$", "")))
          .sort((a, b) => a - b);
        console.log("Orden esperado (menor a mayor):", expectedPrices);

        await authenticatedInventoryPage.sortBy("lohi");

        await expect
          .poll(async () =>
            (await authenticatedInventoryPage.getProductPrices()).map((price) =>
              Number(price.replace("$", "")),
            ),
          )
          .toEqual(expectedPrices);
        console.log(
          "Precios en pantalla (menor a mayor):",
          await authenticatedInventoryPage.getProductPrices(),
        );
      }
    );

    test(
      "abre el detalle de un producto del inventario",
      async ({ page, authenticatedInventoryPage }) => {
        console.log("Ejecutando: abre el detalle de un producto del inventario");
        const productNames = await authenticatedInventoryPage.getProductNames();
        const productName = productNames[0];

        if (!productName) {
          throw new Error("No hay productos disponibles para abrir su detalle.");
        }

        const productDetailPage = new SauceProductDetailPage(page);
        await test.step(`Abrir y verificar el detalle de ${productName}`, async () => {
          await authenticatedInventoryPage.openProductDetail(productName);
          await expect(page).toHaveURL(/inventory-item\.html/);
          await expect(productDetailPage.productName).toHaveText(productName);
          console.log("Producto en el detalle:", productName);
        });
      },
    );
  },
);


test.describe(
  "SauceDemo - Inventario (CP-01 a CP-04)",
  { tag: ["@saucedemo", "@inventory"] },
  () => {
    // Precondición: login con standard_user (fixture) y carrito vacío.
    test.beforeEach(async ({ authenticatedInventoryPage }) => {
      await expect(authenticatedInventoryPage.cartBadge).toBeHidden();
    });

    for (const product of PRODUCTS) {
      test(
        `CP-01 – datos consistentes entre listado y detalle: ${product.name}`,
        async ({ page, authenticatedInventoryPage }) => {
          const listado = await test.step("1. Registrar datos en el listado", () =>
            authenticatedInventoryPage.getProductCardData(product.name),
          );

          await test.step("2. Abrir el detalle desde el nombre", async () => {
            await authenticatedInventoryPage.openProductDetailById(product.id);
            await expect(page).toHaveURL(
              new RegExp(`inventory-item\\.html\\?id=${product.id}$`),
            );
          });

          await test.step("3. Comparar los datos del detalle", async () => {
            const detalle = new SauceProductDetailPage(page);
            expect(listado.name).toBe(product.name);
            expect(listado.price).toBe(product.price);
            await expect(detalle.productName).toHaveText(listado.name);
            await expect(detalle.productDescription).toHaveText(listado.description);
            await expect(detalle.productPrice).toHaveText(listado.price);
            expect(listado.imageSrc).toBeTruthy();
            await expect(detalle.productImage).toHaveAttribute("src", listado.imageSrc!);
            await expect(detalle.btnBackToProducts).toHaveText("Back to products");
          });
        },
      );
    }

    test(
      "CP-02 – el botón cambia a Remove al agregar desde el listado",
      async ({ authenticatedInventoryPage: inventory }) => {
        const addButton = inventory.addToCartButton(BACKPACK.name);
        const removeButton = inventory.removeButton(BACKPACK.name);

        await test.step("1. El botón dice Add to cart", async () => {
          await expect(addButton).toHaveText("Add to cart");
        });

        await test.step("2. Agregar al carrito", async () => {
          await addButton.click();
          await expect(removeButton).toHaveText("Remove");
          await expect(inventory.cartBadge).toHaveText("1");

          const otherCards = inventory.otherProductCards(BACKPACK.name);
          await expect(otherCards).toHaveCount(PRODUCTS.length - 1);
          for (const card of await otherCards.all()) {
            await expect(card.locator("button")).toHaveText("Add to cart");
          }
        });

        await test.step("3. Quitar del carrito", async () => {
          await removeButton.click();
          await expect(addButton).toHaveText("Add to cart");
          await expect(inventory.cartBadge).toBeHidden();
        });
      },
    );

    test(
      "CP-03 – agregar un producto al carrito desde la página de detalle",
      async ({ page, authenticatedInventoryPage: inventory }) => {
        const detalle = new SauceProductDetailPage(page);

        await test.step("1. Entrar al detalle", async () => {
          await inventory.openProductDetailById(BACKPACK.id);
          await expect(page).toHaveURL(
            new RegExp(`inventory-item\\.html\\?id=${BACKPACK.id}$`),
          );
        });

        await test.step("2. Agregar al carrito desde el detalle", async () => {
          await detalle.addToCart();
          await expect(detalle.removeFromCartButton).toHaveText("Remove");
          await expect(detalle.cartBadge).toHaveText("1");
        });

        await test.step("3. Volver al listado", async () => {
          await detalle.goBackToProducts();
          await expect(page).toHaveURL(/inventory\.html/);
          await expect(inventory.removeButton(BACKPACK.name)).toHaveText("Remove");
          await expect(inventory.cartBadge).toHaveText("1");
        });

        await test.step("Variante: el producto está en el carrito con su precio", async () => {
          const cart = new SauceCartPage(page);
          await inventory.openCart();
          await expect(page).toHaveURL(/cart\.html/);
          expect(await cart.getItemNames()).toEqual([BACKPACK.name]);
          await expect(cart.getItemPrice(BACKPACK.name)).toHaveText(BACKPACK.price);
        });
      },
    );

    test(
      "CP-04 – ordenar productos por precio de mayor a menor",
      async ({ authenticatedInventoryPage: inventory }) => {
        await test.step("1. El selector arranca en Name (A to Z)", async () => {
          await expect(inventory.activeSortOption).toHaveText("Name (A to Z)");
        });

        await test.step("2. Seleccionar Price (high to low)", async () => {
          await inventory.sortBy("hilo");
          await expect(inventory.activeSortOption).toHaveText("Price (high to low)");
        });

        const prices = await test.step("3. Leer los precios del listado", async () =>
          (await inventory.getProductPrices()).map(toNumber),
        );

        await test.step("Cada precio es mayor o igual al siguiente", async () => {
          expect(prices.length).toBeGreaterThan(1);
          expect(prices).toEqual([...prices].sort((a, b) => b - a));
        });

        await test.step("Primer y último producto (calculado desde los datos)", async () => {
          const names = await inventory.getProductNames();
          const mostExpensive = PRODUCTS.reduce((a, b) =>
            toNumber(b.price) > toNumber(a.price) ? b : a,
          );
          const cheapest = PRODUCTS.reduce((a, b) =>
            toNumber(b.price) < toNumber(a.price) ? b : a,
          );
          expect(names[0]).toBe(mostExpensive.name);
          expect(names[names.length - 1]).toBe(cheapest.name);
        });

        await test.step("Primer y último producto (valores literales del CP)", async () => {
          const names = await inventory.getProductNames();
          const rawPrices = await inventory.getProductPrices();
          expect([names[0], rawPrices[0]]).toEqual(["Sauce Labs Fleece Jacket", "$49.99"]);
          expect([names.at(-1), rawPrices.at(-1)]).toEqual(["Sauce Labs Onesie", "$7.99"]);
        });
      },
    );
  },
);
