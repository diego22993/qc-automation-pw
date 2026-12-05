import { expect, test } from "../fixtures/saucedemo.fixture";
import { SauceInventoryPage } from "../../pages/saucedemo/SauceInventoryPage";
import { SauceProductDetailPage } from "../../pages/saucedemo/SauceProductDetailPage";

type InventoryProduct = { name: string; price: string };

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

    test("ordena productos por nombre de A a Z", { tag: ["@ordenamientoNombre"] }, async ({
      authenticatedInventoryPage,
    }) => {
      console.log("in progress - ordenando productos por nombre de A a Z");
    });

    test("ordena productos por precio de mayor a menor",{ tag: ["@ordenamientoPrecio"] }, async ({}) => {
      console.log(
        "in progress - ordenando productos por precio de mayor a menor",
      );
    });

    test("ordena productos por precio de menor a mayor",{ tag: ["@ordenamientoPrecio"] }, async ({
      authenticatedInventoryPage,
    }) => {
      //console.log("in progress - ordenando productos por precio de menor a mayor");
      //authenticatedInventoryPage.sortBy("hilo");
      authenticatedInventoryPage.sortByLowToHigh();

      const products = await getInventoryProducts(authenticatedInventoryPage);

      for (let index = 0; index < products.length - 1; index++) {
        const currentPrice = Number(products[index].price.replace("$", ""));
        const nextPrice = Number(products[index + 1].price.replace("$", ""));
        expect(currentPrice).toBeLessThanOrEqual(nextPrice);
      }
    });

    test("abre el detalle de un producto del inventario", async ({
      authenticatedInventoryPage,
    }) => {
      console.log(
        "in progress - abriendo el detalle de un producto del inventario",
      );
    });
  },
);
