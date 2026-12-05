import { expect, test } from "../fixtures/saucedemo.fixture";
import { SauceInventoryPage } from "../../pages/saucedemo/SauceInventoryPage";
import { SauceProductDetailPage } from "../../pages/saucedemo/SauceProductDetailPage";


type InventoryProduct = { name: string; price: string};
const InventoryProducts: InventoryProduct[] = [];
// Lee los nombres y precios del inventario y los combina en una lista de objetos.
async function getInventoryProducts(
  inventoryPage: SauceInventoryPage,
): Promise<InventoryProduct[]> {
  // crear una cosntante para almancenar nombres -> usando algun método
  const listadoNombres = await inventoryPage.getProductNames();
  // crear una cosntante para almancenar precios -> usando algun método
  const listadoPrecios = await inventoryPage.getProductPrices();
  if (listadoNombres.length !== listadoPrecios.length) {
    throw new Error(
      "La cantidad de nombres y precios no coincide. No se puede crear la lista de productos.",
    );
  }
  if (listadoNombres.length === 0) {
    throw new Error("No se encontraron productos en el inventario.");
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

    test("ordena productos por precio de menor a mayor", async ({authenticatedInventoryPage}) => {
        await authenticatedInventoryPage.sortByLowToHigh();
        test.step("Verifica que los productos estén ordenados por precio de menor a mayor", async () => {
          const products = await getInventoryProducts(authenticatedInventoryPage);
        for (let i = 0; i < products.length - 1; i++) {
          const currentPrice = parseFloat(products[i].price.replace("$", ""));
          const nextPrice = parseFloat(products[i + 1].price.replace("$", ""));
          expect(currentPrice).toBeLessThanOrEqual(nextPrice);
        }
      });
    });

    test ("Ordena productos por nombre de Z a A", async ({authenticatedInventoryPage}) => {
      await authenticatedInventoryPage.sortBy("za");
      test.step("Verifica que los productos estén ordenados por nombre de Z a A", async () => {
        const products = await getInventoryProducts(authenticatedInventoryPage);
        for (let i = 0; i < products.length - 1; i++) {
          const currentName = products[i].name;
          const nextName = products[i + 1].name;
          expect(currentName.localeCompare(nextName)).toBeGreaterThanOrEqual(0);
        }
      });
    });
    test("abre el detalle de un producto del inventario", async ({}) => {});
    },
  );

