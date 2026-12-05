import { expect, test } from "../fixtures/saucedemo.fixture";
import { SauceInventoryPage } from "../../pages/saucedemo/SauceInventoryPage";
import { SauceProductDetailPage } from "../../pages/saucedemo/SauceProductDetailPage";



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
      "ordena productos por precio de mayor a menor",
      async ({ authenticatedInventoryPage }) => {
        console.log("Ejecutando: ordena productos por precio de mayor a menor");

        const expectedPrices = (await authenticatedInventoryPage.getProductPrices())
          .map((price) => Number(price.replace("$", "")))
          .sort((a, b) => b - a);
        console.log("Orden esperado (mayor a menor):", expectedPrices);

        await authenticatedInventoryPage.sortBy("hilo");

        await expect
          .poll(async () =>
            (await authenticatedInventoryPage.getProductPrices()).map((price) =>
              Number(price.replace("$", "")),
            ),
          )
          .toEqual(expectedPrices);
        console.log(
          "Precios en pantalla (mayor a menor):",
          await authenticatedInventoryPage.getProductPrices(),
        );
      }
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

