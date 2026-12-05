import { expect, test } from "../fixtures/saucedemo.fixture";
import { SauceInventoryPage } from "../../pages/saucedemo/SauceInventoryPage";
import { SauceProductDetailPage } from "../../pages/saucedemo/SauceProductDetailPage";

type InventoryProduct = { name: string; price: string };

// Lee los nombres y precios del inventario y los combina en una lista de objetos.
async function getInventoryProducts(
  inventoryPage: SauceInventoryPage,
): Promise<InventoryProduct[]> {
  const listadoNombres = await inventoryPage.getProductNames();
  const listadoPrecios = await inventoryPage.getProductPrices();
  
  if(listadoNombres.length !== listadoPrecios.length) {
    throw new Error("el numero de nombre y precios no coincide.");
  }

  if(listadoNombres.length === 0) {
    throw new Error("no hay productos en el inventario.");
  }

  const products: InventoryProduct[] = [];

  for (let i = 0; i < listadoNombres.length; i++) {
    products.push({ name: listadoNombres[i], price: listadoPrecios[i] });
    console.log(`Producto agregado: ${listadoNombres[i]} - ${listadoPrecios[i]}`);
  }

  return products;
}

test.describe(
  "SauceDemo - Inventario",
  { tag: ["@saucedemo", "@inventory"] },
  () => {
    test("muestra productos en el inventario", async ({
      page,
      authenticatedInventoryPage,
    }) => {
      test.step("Verifica que la página de inventario esté cargada", async () => {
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
    test("ordena productos por nombre de A a Z", async ({
      authenticatedInventoryPage,
    }) => {
      console.log("in progress - ordenando productos por nombre de A a Z");
    });
    test("ordena productos por precio de mayor a menor", async ({}) => {});
    test("ordena productos por precio de menor a mayor", async ({}) => {});
    test("abre el detalle de un producto del inventario", async ({}) => {});
  },
);

test.describe("SauceDemo - Inventario", () => { // ← apertura que faltaba
  test("ordena productos por nombre de A a Z", async ({ page }) => {
    // ...
  });

  test("ordena productos por precio de mayor a menor", async ({ page }) => {
    // ...
  });

  test("ordena productos por precio de menor a mayor", async ({ authenticatedInventoryPage }) => {
    authenticatedInventoryPage.sortByLowToHigh();
  });

  test("abre el detalle de un producto del inventario", async ({ page }) => {
    // ...
  });
});