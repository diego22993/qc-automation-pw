import { expect, test } from "../fixtures/saucedemo.fixture";
import { SauceInventoryPage } from "../../pages/saucedemo/SauceInventoryPage";
import { SauceProductDetailPage } from "../../pages/saucedemo/SauceProductDetailPage";

type InventoryProducts = { name: string; price: string; description: string; image: string };

// Lee los nombres, precios, descripciones y imágenes de los productos del inventario y los combina en una lista de objetos.
async function getInventoryProducts(
  inventoryPage: SauceInventoryPage,
): Promise<InventoryProducts[]> {

  // crear una constante para almacenar nombres. usando algún método
  const listadoNombres = await inventoryPage.getProductNames();

  // crear una constante para almacenar precios. usando algún método
  const listadoPrecios = await inventoryPage.getProductPrices();

  // crear una constante para almacenar descripciones. usando algún método
  const listadoDescripciones = await inventoryPage.getProductDescriptions();

  // crear una constante para almacenar imágenes. usando algún método
  const listadoImagenes = await inventoryPage.getProductImages();

  if (listadoNombres.length !== listadoPrecios.length ||
    listadoNombres.length !== listadoDescripciones.length ||
    listadoNombres.length !== listadoImagenes.length) {
    throw new Error(
      "La cantidad de nombres, precios, descripciones e imágenes no coincide.",
    );
  }

  if (listadoNombres.length === 0) {
    throw new Error("No se encontraron productos en el inventario.");
  }

  const products: InventoryProducts[] = [];

  for (let i = 0; i < listadoNombres.length; i++) {
    products.push({
      name: listadoNombres[i],
      price: listadoPrecios[i],
      description: listadoDescripciones[i],
      image: listadoImagenes[i],
    });
  }

  return products;
};

test.describe(
  "SauceDemo - Inventario",
  { tag: ["@saucedemo", "@inventory"] },
  () => {

    test("muestra productos en el inventario",
      async ({
        page,
        authenticatedInventoryPage
      }) => {

        await test.step("Verifica que la página de inventario se haya cargado correctamente", async () => {
          await authenticatedInventoryPage.waitUntilLoaded();
        });

        await test.step("Verifica que la URL de la página de inventario sea correcta", async () => {
          await expect(page).toHaveURL(/inventory.html/);
        });

        await test.step("Obtiene y verifica que haya productos en el inventario", async () => {
          const products = await getInventoryProducts(authenticatedInventoryPage);
          expect(products.length).toBeGreaterThanOrEqual(1);
          console.log("Productos en el inventario:", products);
        });

      });

    test("ordena productos por nombre de A a Z", { tag: ["@ordenamientoNombre"] },
      async ({
        authenticatedInventoryPage
      }) => {

        await test.step("Ordena los productos por nombre de A a Z", async () => {
          await authenticatedInventoryPage.sortByNameAToZ();
        });

        await test.step("Obtiene los productos ordenados y verifica que estén en orden alfabético ascendente", async () => {
          const products = await getInventoryProducts(authenticatedInventoryPage);

          // Se recorre cada elemento y devuelve un array nuevo con los nombres
          const productNames = products.map(product => product.name);

          // Se crea una copia de productNames y .sort lo ordena alfabeticamente de A a Z. 
          // Usa una función de comparación que utiliza localeCompare para comparar los strings.
          const sortedNames = [...productNames].sort((a, b) => a.localeCompare(b));

          // Se compara con el array original para verificar que estén en orden.
          expect(productNames).toEqual(sortedNames);
        });

        console.log("Productos ordenados por nombre de A a Z:", await getInventoryProducts(authenticatedInventoryPage));

      });

    test("ordena productos por nombre de Z a A", { tag: ["@ordenamientoNombre"] },
      async ({
        authenticatedInventoryPage
      }) => {

        await test.step("Ordena los productos por nombre de Z a A", async () => {
          await authenticatedInventoryPage.sortByNameZToA();
        });

        await test.step("Obtiene los productos ordenados y verifica que estén en orden alfabético descendente", async () => {
          const products = await getInventoryProducts(authenticatedInventoryPage);

          // Se recorre cada elemento y devuelve un array nuevo con los nombres
          const productNames = products.map(product => product.name);

          // Se crea una copia de productNames y .sort lo ordena alfabeticamente de Z a A. 
          // Usa una función de comparación que utiliza localeCompare para comparar los strings.
          const sortedNames = [...productNames].sort((a, b) => b.localeCompare(a));

          // Se compara con el array original para verificar que estén en orden.
          expect(productNames).toEqual(sortedNames);
        });
        console.log("Productos ordenados por nombre de Z a A:", await getInventoryProducts(authenticatedInventoryPage));

      });

    test("ordena productos por precio de mayor a menor", { tag: ["@ordenamientoPrecio"] },
      async ({
        authenticatedInventoryPage
      }) => {

        await test.step("Ordena los productos por precio de mayor a menor", async () => {
          await authenticatedInventoryPage.sortByHighToLow();
        });

        await test.step("Obtiene los productos ordenados y verifica que estén en orden descendente", async () => {
          const products = await getInventoryProducts(authenticatedInventoryPage);

          for (let index = 0; index < products.length - 1; index++) {
            const currentPrice = Number(products[index].price.replace("$", ""));
            const nextPrice = Number(products[index + 1].price.replace("$", ""));
            expect(currentPrice).toBeGreaterThanOrEqual(nextPrice);
          }
        });

        console.log("Productos ordenados por precio de mayor a menor:", await getInventoryProducts(authenticatedInventoryPage));

      });

    test("ordena productos por precio de menor a mayor", { tag: ["@ordenamientoPrecio"] },
      async ({
        authenticatedInventoryPage
      }) => {

        await test.step("Ordena los productos por precio de menor a mayor", async () => {
          await authenticatedInventoryPage.sortByLowToHigh();
        });

        await test.step("Obtiene los productos ordenados y verifica que estén en orden ascendente", async () => {
          const products = await getInventoryProducts(authenticatedInventoryPage);

          for (let index = 0; index < products.length - 1; index++) {
            const currentPrice = Number(products[index].price.replace("$", ""));
            const nextPrice = Number(products[index + 1].price.replace("$", ""));
            expect(currentPrice).toBeLessThanOrEqual(nextPrice);
          }
        });

        console.log("Productos ordenados por precio de menor a mayor:", await getInventoryProducts(authenticatedInventoryPage));
      });

    test("abre el detalle de un producto del inventario", { tag: ["@detalleProducto"] },
      async ({ page, authenticatedInventoryPage }) => {

        const productDetailPage = new SauceProductDetailPage(page);

        const firstProduct = await test.step("Tomar el primer producto", async () => {
          const products = await getInventoryProducts(authenticatedInventoryPage);
          const product = products[0];

          if (!product) {
            throw new Error("No se encontraron productos en el inventario.");
          }

          return product;
        });

        await test.step("Abrir el detalle del primer producto", async () => {
          await authenticatedInventoryPage.openProductDetail(firstProduct.name);
          await expect(page).toHaveURL(/inventory-item\.html/);
        });

        await test.step("Verificar nombre, precio y descripción", async () => {
          await expect(productDetailPage.productName).toHaveText(firstProduct.name);
          await expect(productDetailPage.productPrice).toHaveText(firstProduct.price);
          await expect(productDetailPage.productDescription).toHaveText(firstProduct.description);
        });

        await test.step("Verificar la imagen", async () => {
          await expect(productDetailPage.productImage).toBeVisible();
          await expect(productDetailPage.productImage).toHaveAttribute("src", firstProduct.image);
          // Verifica que la imagen se haya cargado correctamente. .poll reintenta para dar tiempo a que la imagen cargue.
          await expect.poll(() => productDetailPage.isProductImageLoaded()).toBe(true);
        });

      });
  },
);

