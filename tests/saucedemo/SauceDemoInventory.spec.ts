import { expect, test } from "../fixtures/saucedemo.fixture";
import { SauceInventoryPage } from "../../pages/saucedemo/SauceInventoryPage";
import { SauceProductDetailPage } from "../../pages/saucedemo/SauceProductDetailPage";
import { SauceCartPage } from "../../pages/saucedemo/SauceCartPage";
import { loadSauceDemoProducts } from "../../utils/saucedemo/productProvider";

type InventoryProduct = { name: string; price: string };

// Lee los nombres y precios del inventario y los combina en una lista de objetos.
async function getInventoryProducts(
  inventoryPage: SauceInventoryPage,
): Promise<InventoryProduct[]> {
  // crear una cosntante para almancenar nombres -> usando algun método
  const listadoNombres = await inventoryPage.getProductNames();
  // crear una cosntante para almancenar precios -> usando algun método
  const listadoPrecios = await inventoryPage.getProductPrices();

  if (listadoNombres.length !== listadoPrecios.length) {
    throw new Error("El número de nombres y precios no coincide");
  }
  if (listadoNombres.length === 0) {
    throw new Error("No se encontraron productos en el inventario");
  }
  const products: InventoryProduct[] = [];
  for (let i = 0; i < listadoNombres.length; i++) {
    products.push({ name: listadoNombres[i], price: listadoPrecios[i] });
    console.log(
      `Producto agregado: ${listadoNombres[i]} - ${listadoPrecios[i]}`,
    );
  }

  return products;
}

const PRODUCTS = loadSauceDemoProducts();
const BACKPACK = PRODUCTS.find((product) => product.name === "Sauce Labs Backpack");

if (!BACKPACK) {
  throw new Error("Falta Sauce Labs Backpack en data/saucedemo-products.json.");
}


function getPriceValue(price: string): number {
  return Number(price.replace("$", ""));
}

test.describe(
  "SauceDemo - Inventario",
  { tag: ["@saucedemo", "@inventory"] },
  () => {
    test("muestra productos en el inventario", async ({
      page,
      authenticatedInventoryPage,
    }) => {
      await test.step("Verifica que la página de inventario esté cargada", async () => {
        await authenticatedInventoryPage.waitUntilLoaded();
      });
      await test.step("Verifica que la URL sea la correcta", async () => {
        await expect(page).toHaveURL("inventory.html");
      });
      await test.step("Obtiene los productos del inventario", async () => {
        const products = await getInventoryProducts(authenticatedInventoryPage);
        expect(products.length).toBeGreaterThanOrEqual(1);
      });
    });

    test(
      "ordena productos por nombre de A a Z",
      { tag: ["@ordenamientoNombre"] },
      async ({ authenticatedInventoryPage }) => {
        await test.step("Ordena el inventario por nombre ascendente", async () => {
          await authenticatedInventoryPage.sortBy("az");
        });

        await test.step("Comprueba que los nombres estén ordenados de A a Z", async () => {
          const products = await getInventoryProducts(authenticatedInventoryPage);

          for (let index = 0; index < products.length - 1; index++) {
            expect(
              products[index].name.localeCompare(products[index + 1].name),
            ).toBeLessThanOrEqual(0);
          }
        });
      },
    );

    test(
      "ordena productos por precio de mayor a menor",
      { tag: ["@ordenamientoPrecio"] },
      async ({ authenticatedInventoryPage }) => {
        await test.step("Ordena el inventario por precio descendente", async () => {
          await authenticatedInventoryPage.sortBy("hilo");
        });

        await test.step("Comprueba que los precios estén de mayor a menor", async () => {
          const products = await getInventoryProducts(authenticatedInventoryPage);

          for (let index = 0; index < products.length - 1; index++) {
            expect(getPriceValue(products[index].price)).toBeGreaterThanOrEqual(
              getPriceValue(products[index + 1].price),
            );
          }
        });
      },
    );

    test(
      "ordena productos por precio de menor a mayor",
      { tag: ["@ordenamientoPrecio"] },
      async ({ authenticatedInventoryPage }) => {
        await test.step("Ordena el inventario por precio ascendente", async () => {
          await authenticatedInventoryPage.sortByLowToHigh();
        });

        await test.step("Comprueba que los precios estén de menor a mayor", async () => {
          const products = await getInventoryProducts(authenticatedInventoryPage);

          for (let index = 0; index < products.length - 1; index++) {
            expect(getPriceValue(products[index].price)).toBeLessThanOrEqual(
              getPriceValue(products[index + 1].price),
            );
          }
        });
      },
    );

    test(
      "abre el detalle de un producto del inventario",
      async ({ authenticatedInventoryPage, page }) => {
        const [product] = await test.step(
          "Obtiene el primer producto del inventario",
          async () => getInventoryProducts(authenticatedInventoryPage),
        );
        expect(product).toBeDefined();

        await test.step("Abre el detalle del producto", async () => {
          await authenticatedInventoryPage.openProductDetail(product.name);
        });

        const productDetailPage = new SauceProductDetailPage(page);
        await test.step("Verifica los datos visibles del detalle", async () => {
          await productDetailPage.waitUntilLoaded();
          await expect(page).toHaveURL(/inventory-item\.html/);
          await expect(productDetailPage.productName).toHaveText(product.name);
          expect(await productDetailPage.isProductDescriptionVisible()).toBe(true);
          expect(await productDetailPage.isProductPriceVisible()).toBe(true);
          expect(await productDetailPage.isProductImageVisible()).toBe(true);
          expect(await productDetailPage.isAddToCartButtonVisible()).toBe(true);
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
          (await inventory.getProductPrices()).map(getPriceValue),
        );

        await test.step("Cada precio es mayor o igual al siguiente", async () => {
          expect(prices.length).toBeGreaterThan(1);
          expect(prices).toEqual([...prices].sort((a, b) => b - a));
        });

        await test.step("Primer y último producto (calculado desde los datos)", async () => {
          const names = await inventory.getProductNames();
          const mostExpensive = PRODUCTS.reduce((a, b) =>
            getPriceValue(b.price) > getPriceValue(a.price) ? b : a,
          );
          const cheapest = PRODUCTS.reduce((a, b) =>
            getPriceValue(b.price) < getPriceValue(a.price) ? b : a,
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
