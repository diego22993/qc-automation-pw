import { expect, test } from "../fixtures/saucedemo.fixture";
import { SauceInventoryPage } from "../../pages/saucedemo/SauceInventoryPage";
import { SauceProductDetailPage } from "../../pages/saucedemo/SauceProductDetailPage";

// Estructura sencilla para guardar juntos el nombre y el precio de cada producto.
type InventoryProduct = {
  name: string;
  price: number;
};

// Lee los nombres y precios del inventario y los combina en una lista de objetos.
async function getInventoryProducts(
  inventoryPage: SauceInventoryPage,
): Promise<InventoryProduct[]> {
  // El orden de ambas listas corresponde al orden de los productos en la página.
  const productNames = await inventoryPage.getProductNames();
  const productPrices = await inventoryPage.getProductPrices();

  // Aquí agregaremos un objeto por cada producto.
  const products: InventoryProduct[] = [];

  // Si las listas tienen tamaños diferentes, no podemos asociar nombre y precio.
  if (productNames.length !== productPrices.length) {
    throw new Error("Cada producto debe tener un nombre y un precio.");
  }

  // Sin productos, no hay datos para comparar ni validar.
  if (productNames.length === 0) {
    throw new Error("No hay productos para validar el orden del inventario.");
  }

  // Recorremos las listas usando el mismo índice para relacionar cada nombre con su precio.
  for (let index = 0; index < productNames.length; index++) {
    const name = productNames[index];
    const priceText = productPrices[index];

    // Evita guardar un producto si falta alguno de sus dos datos.
    if (!name || !priceText) {
      throw new Error(`Faltan datos para el producto ${index + 1}.`);
    }

    // El sitio muestra el precio como texto, por ejemplo "$29.99"; lo convertimos a número.
    const price = Number(priceText.replace("$", ""));
    if (Number.isNaN(price)) {
      throw new Error(`El precio del producto "${name}" no es válido.`);
    }

    // Guardamos ambos datos juntos para consultarlos en los tests.
    products.push({ name, price });
  }

  // Devolvemos la lista completa de productos.
  return products;
}

test.describe(
  "SauceDemo - Inventario",
  { tag: ["@saucedemo", "@inventory"] },
  () => {
    test(
      "muestra productos en el inventario",
      async ({ page, authenticatedInventoryPage }) => {
        // Al solicitar este fixture, Playwright inicia sesión y espera el inventario.
        await authenticatedInventoryPage.waitUntilLoaded();

        // Confirma que el login dejó al navegador en el inventario.
        await expect(page).toHaveURL(/inventory\.html/);

        // La primera tarjeta visible confirma que el inventario tiene productos.
        await expect(
          page.locator('[data-test="inventory-item-name"]').first(),
        ).toBeVisible();
      },
    );

    test(
      "ordena productos por nombre de A a Z",
      async ({ authenticatedInventoryPage }) => {
        // Selecciona la opción de orden alfabético ascendente.
        await authenticatedInventoryPage.sortBy("az");

        // Lee los productos una vez aplicada la opción.
        const products = await getInventoryProducts(
          authenticatedInventoryPage,
        );

        // Compara cada producto con el siguiente; el último no tiene otro posterior.
        for (let index = 0; index < products.length - 1; index++) {
          // localeCompare devuelve un valor menor o igual a cero si están en orden A-Z.
          expect(
            products[index].name.localeCompare(products[index + 1].name),
          ).toBeLessThanOrEqual(0);
        }
      },
    );

    test(
      "ordena productos por precio de mayor a menor",
      async ({ authenticatedInventoryPage }) => {
        // "hilo" significa ordenar por precio alto primero.
        await authenticatedInventoryPage.sortBy("hilo");

        // Obtiene el inventario ya ordenado como una lista de objetos.
        const products = await getInventoryProducts(
          authenticatedInventoryPage,
        );

        // Recorre los productos consecutivos para comprobar el orden descendente.
        for (let index = 0; index < products.length - 1; index++) {
          // El precio actual debe ser mayor o igual al del siguiente producto.
          expect(products[index].price).toBeGreaterThanOrEqual(
            products[index + 1].price,
          );
        }
      },
    );

    test(
      "ordena productos por precio de menor a mayor",
      async ({ authenticatedInventoryPage }) => {
        // "lohi" significa ordenar por precio bajo primero.
        await authenticatedInventoryPage.sortBy("lohi");

        // Obtiene el inventario ya ordenado como una lista de objetos.
        const products = await getInventoryProducts(
          authenticatedInventoryPage,
        );

        // Recorre los productos consecutivos para comprobar el orden ascendente.
        for (let index = 0; index < products.length - 1; index++) {
          // El precio actual debe ser menor o igual al del siguiente producto.
          expect(products[index].price).toBeLessThanOrEqual(
            products[index + 1].price,
          );
        }
      },
    );

    test(
      "abre el detalle de un producto del inventario",
      async ({ page, authenticatedInventoryPage }) => {
        // Lee los nombres y toma el primero para abrir su detalle.
        const [productName] =
          await authenticatedInventoryPage.getProductNames();

        // Si el inventario está vacío, no hay producto que abrir.
        if (!productName) {
          throw new Error("No se encontró ningún producto en el inventario.");
        }

        // Abre la página de detalle del producto seleccionado.
        await authenticatedInventoryPage.openProductDetail(productName);

        // Comprueba la URL y los datos principales que muestra el detalle.
        await expect(page).toHaveURL(/inventory-item\.html/);
        const productDetailPage = new SauceProductDetailPage(page);
        await expect(productDetailPage.productName).toHaveText(productName);
        await expect(productDetailPage.productPrice).toBeVisible();
      },
    );
  },
);

