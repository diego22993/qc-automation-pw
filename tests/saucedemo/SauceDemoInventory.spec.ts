import { expect, test } from "../fixtures/saucedemo.fixture";
import { SauceInventoryPage } from "../../pages/saucedemo/SauceInventoryPage";
import { SauceProductDetailPage } from "../../pages/saucedemo/SauceProductDetailPage";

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
