# Guía práctica: crear `SauceDemoInventory.spec.ts` desde cero

## Objetivo

Crear pruebas sencillas para el inventario de SauceDemo. Al terminar, el spec:

1. Verifica que el inventario tenga productos.
2. Comprueba el orden alfabético de A a Z.
3. Comprueba precios de mayor a menor.
4. Comprueba precios de menor a mayor.
5. Abre el detalle de un producto y valida su nombre y precio.

La guía usa estructuras de datos y ciclos `for` explícitos para que se entienda cómo comparar los productos. No se usa `expect.poll`.

## Antes de empezar

Abre PowerShell en la carpeta raíz del proyecto y confirma que existen estos archivos:

| Archivo | Para qué se utiliza |
|---|---|
| `playwright.config.ts` | Configura Playwright y el proyecto de navegador |
| `tests/fixtures/saucedemo.fixture.ts` | Abre SauceDemo y prepara el login |
| `pages/saucedemo/SauceInventoryPage.ts` | Interactúa con el inventario |
| `pages/saucedemo/SauceProductDetailPage.ts` | Representa el detalle de un producto |
| `utils/saucedemo/loginScenarioProvider.ts` | Lee y valida escenarios de login |
| `data/saucedemo-login-scenarios.json` | Contiene las credenciales de demostración |

Si trabajas sobre una copia de este repositorio, esos archivos forman parte del proyecto base. Si alguno falta, revisa las secciones de fixture y Page Objects antes de crear el spec.

Instala dependencias y navegadores si todavía no lo hiciste:

```powershell
npm ci
npx playwright install chromium
```

En esta configuración, el project de escritorio habilitado se llama `chromium`. Si cambió la configuración, consulta los nombres disponibles con:

```powershell
npx playwright test --list
```

## 1. Entender el flujo de la prueba

Cada test debe poder ejecutarse de manera independiente. El fixture `authenticatedInventoryPage` prepara el estado inicial: abre SauceDemo, inicia sesión y espera que el inventario esté listo.

```text
fixture autenticado
        ↓
  inventario cargado
        ↓
 acción del test
        ↓
 comparación del resultado esperado
```

El spec no necesita repetir el código de login en cada test: solicita el fixture y Playwright ejecuta su preparación.

## 2. Revisar el fixture personalizado

En `tests/fixtures/saucedemo.fixture.ts` debe existir un fixture llamado `authenticatedInventoryPage`. En este repositorio ya está preparado; si en tu copia falta, agrégalo al fixture existente sin borrar los demás fixtures.

Conserva los imports existentes de `test as base`, `expect` y `SauceLoginPage`. Agrega los imports y el tipo siguientes si todavía no están:

```ts
import { SauceInventoryPage } from "../../pages/saucedemo/SauceInventoryPage";
import { loadSauceDemoLoginScenarios } from "../../utils/saucedemo/loginScenarioProvider";

type SauceDemoFixtures = {
  sauceLoginPage: SauceLoginPage;
  authenticatedInventoryPage: SauceInventoryPage;
};
```

Después, dentro del objeto de `base.extend<SauceDemoFixtures>({ ... })`, agrega esta propiedad. Debe quedar junto a `sauceLoginPage`, separada por una coma:

```ts
authenticatedInventoryPage: async ({ page, sauceLoginPage }, use) => {
  const validLoginScenario = loadSauceDemoLoginScenarios().find(
    (scenario) => scenario.expectedOutcome === "success",
  );

  if (!validLoginScenario) {
    throw new Error("No se encontró un escenario de login exitoso.");
  }

  await Promise.all([
    sauceLoginPage.waitForInventoryPage(),
    sauceLoginPage.login(
      validLoginScenario.username,
      validLoginScenario.password,
    ),
  ]);

  const inventoryPage = new SauceInventoryPage(page);
  await inventoryPage.waitUntilLoaded();
  await use(inventoryPage);
},
```

### ¿Qué hace este fixture?

1. Busca en los escenarios una cuenta cuyo resultado esperado sea exitoso.
2. Si no encuentra una, muestra un error claro.
3. Completa el login y espera la navegación a inventario.
4. Crea el Page Object del inventario y espera que esté visible.
5. Entrega `inventoryPage` al test que lo solicitó.

La espera de navegación se inicia junto con el login para no perder la transición de página. En los tests solo usamos el fixture; no repetimos estos pasos.

## 3. Revisar los Page Objects

### Inventario

`pages/saucedemo/SauceInventoryPage.ts` debe ofrecer, al menos, estos métodos:

- `waitUntilLoaded()`
- `sortBy("az" | "hilo" | "lohi")`
- `getProductNames()`
- `getProductPrices()`
- `openProductDetail(productName)`

Los valores de orden significan:

| Valor | Orden |
|---|---|
| `"az"` | Nombre de A a Z |
| `"hilo"` | Precio de mayor a menor |
| `"lohi"` | Precio de menor a mayor |

### Detalle de producto

`pages/saucedemo/SauceProductDetailPage.ts` debe encapsular los locators del nombre y precio que aparecen en la página de detalle:

```ts
readonly productName: Locator;
readonly productPrice: Locator;

// Dentro del constructor:
this.productName = page.locator(".inventory_details_name");
this.productPrice = page.locator(".inventory_details_price");
```

Los locators están expuestos para que el spec pueda usarlos con aserciones web-first, por ejemplo `toHaveText()` y `toBeVisible()`. Evitamos el selector genérico de las tarjetas, que puede coincidir con varios productos.

## 4. Crear el archivo del spec

Crea el archivo:

```text
tests/saucedemo/SauceDemoInventory.spec.ts
```

Pega este contenido completo:

```ts
import { expect, test } from "../fixtures/saucedemo.fixture";
import { SauceInventoryPage } from "../../pages/saucedemo/SauceInventoryPage";
import { SauceProductDetailPage } from "../../pages/saucedemo/SauceProductDetailPage";

// Cada objeto representa un producto del inventario.
type InventoryProduct = {
  name: string;
  price: number;
};

// Lee los nombres y precios, y los combina en una lista de productos.
async function getInventoryProducts(
  inventoryPage: SauceInventoryPage,
): Promise<InventoryProduct[]> {
  // Ambas listas siguen el mismo orden que los productos de la página.
  const productNames = await inventoryPage.getProductNames();
  const productPrices = await inventoryPage.getProductPrices();

  // Aquí guardaremos juntos el nombre y el precio de cada producto.
  const products: InventoryProduct[] = [];

  // Comprobamos que se pueda relacionar cada nombre con un precio.
  if (productNames.length !== productPrices.length) {
    throw new Error("Cada producto debe tener un nombre y un precio.");
  }

  // No se puede comprobar el orden de una lista vacía.
  if (productNames.length === 0) {
    throw new Error("No hay productos para validar el orden del inventario.");
  }

  // index recorre las dos listas: en ambas, el mismo índice corresponde al mismo producto.
  for (let index = 0; index < productNames.length; index++) {
    const name = productNames[index];
    const priceText = productPrices[index];

    // Informamos si falta el nombre o el precio de este producto.
    if (!name || !priceText) {
      throw new Error(`Faltan datos para el producto ${index + 1}.`);
    }

    // El precio llega como texto, por ejemplo "$29.99"; quitamos "$" y lo convertimos a número.
    const price = Number(priceText.replace("$", ""));

    // Un precio que no se pudo convertir no sirve para comparar.
    if (Number.isNaN(price)) {
      throw new Error(`El precio del producto "${name}" no es válido.`);
    }

    // Agregamos un objeto a la lista, por ejemplo { name: "Sauce Labs Backpack", price: 29.99 }.
    products.push({ name, price });
  }

  // Devolvemos la lista de productos ya preparada para las comparaciones.
  return products;
}

test.describe(
  "SauceDemo - Inventario",
  { tag: ["@saucedemo", "@inventory"] },
  () => {
    test(
      "muestra productos en el inventario",
      async ({ page, authenticatedInventoryPage }) => {
        // Al solicitar este fixture, Playwright inicia sesión y carga el inventario.
        await authenticatedInventoryPage.waitUntilLoaded();

        // Confirma que estamos en la URL del inventario.
        await expect(page).toHaveURL(/inventory\.html/);

        // Confirma que al menos el primer nombre de producto está visible.
        await expect(
          page.locator('[data-test="inventory-item-name"]').first(),
        ).toBeVisible();
      },
    );

    test(
      "ordena productos por nombre de A a Z",
      async ({ authenticatedInventoryPage }) => {
        // Selecciona la opción A-Z en el menú de ordenamiento.
        await authenticatedInventoryPage.sortBy("az");

        // Guarda los productos que ahora aparecen en pantalla.
        const products = await getInventoryProducts(
          authenticatedInventoryPage,
        );

        // Compara cada nombre con el que sigue; el último no tiene un siguiente.
        for (let index = 0; index < products.length - 1; index++) {
          // Si el resultado es <= 0, el nombre actual está antes o igual al siguiente.
          expect(
            products[index].name.localeCompare(products[index + 1].name),
          ).toBeLessThanOrEqual(0);
        }
      },
    );

    test(
      "ordena productos por precio de mayor a menor",
      async ({ authenticatedInventoryPage }) => {
        // Selecciona la opción de precio alto primero.
        await authenticatedInventoryPage.sortBy("hilo");

        // Guarda los productos ordenados, con sus precios como números.
        const products = await getInventoryProducts(
          authenticatedInventoryPage,
        );

        // Compara el precio de cada producto con el del siguiente.
        for (let index = 0; index < products.length - 1; index++) {
          // En orden descendente, el precio actual debe ser >= al siguiente.
          expect(products[index].price).toBeGreaterThanOrEqual(
            products[index + 1].price,
          );
        }
      },
    );

    test(
      "ordena productos por precio de menor a mayor",
      async ({ authenticatedInventoryPage }) => {
        // Selecciona la opción de precio bajo primero.
        await authenticatedInventoryPage.sortBy("lohi");

        // Guarda los productos ordenados, con sus precios como números.
        const products = await getInventoryProducts(
          authenticatedInventoryPage,
        );

        // Compara el precio de cada producto con el del siguiente.
        for (let index = 0; index < products.length - 1; index++) {
          // En orden ascendente, el precio actual debe ser <= al siguiente.
          expect(products[index].price).toBeLessThanOrEqual(
            products[index + 1].price,
          );
        }
      },
    );

    test(
      "abre el detalle de un producto del inventario",
      async ({ page, authenticatedInventoryPage }) => {
        // Lee los nombres y guarda el primero en productName.
        const [productName] =
          await authenticatedInventoryPage.getProductNames();

        // Si no hay productos, no hay ninguno que abrir.
        if (!productName) {
          throw new Error("No se encontró ningún producto en el inventario.");
        }

        // Usa el Page Object del inventario para abrir ese producto.
        await authenticatedInventoryPage.openProductDetail(productName);

        // Crea el Page Object de la pantalla de detalle.
        const productDetailPage = new SauceProductDetailPage(page);

        // Verifica que se abrió el detalle y que corresponde al producto elegido.
        await expect(page).toHaveURL(/inventory-item\.html/);
        await expect(productDetailPage.productName).toHaveText(productName);
        await expect(productDetailPage.productPrice).toBeVisible();
      },
    );
  },
);
```

## 5. Entender las estructuras de datos

### Lista de nombres y lista de precios

El Page Object devuelve dos arreglos de texto:

```ts
const productNames: string[] = await inventoryPage.getProductNames();
const productPrices: string[] = await inventoryPage.getProductPrices();
```

El índice vincula los valores que pertenecen al mismo producto:

```text
productNames[0]  ↔ productPrices[0]
productNames[1]  ↔ productPrices[1]
productNames[2]  ↔ productPrices[2]
```

### Lista de objetos

El spec combina cada par en un objeto:

```ts
{ name: "Sauce Labs Backpack", price: 29.99 }
```

La lista completa (`InventoryProduct[]`) permite mantener juntos los datos y comparar los productos sin perder la relación entre nombre y precio.

### Cómo avanza el `for`

```ts
for (let index = 0; index < products.length - 1; index++) {
  // comparar products[index] con products[index + 1]
}
```

- `index` empieza en `0`, el primer producto.
- `index + 1` señala el producto siguiente.
- Se usa `products.length - 1` porque el último elemento no tiene un siguiente con el cual compararse.
- Cada vuelta compara una pareja: posiciones `0` y `1`, luego `1` y `2`, después `2` y `3`, etc.

Para precios descendentes se exige `precio actual >= precio siguiente`. Para precios ascendentes se exige `precio actual <= precio siguiente`.

## 6. Ejecutar las pruebas en PowerShell

Lista las pruebas descubiertas:

```powershell
npx playwright test --list 'tests\\saucedemo\\SauceDemoInventory.spec.ts'
```

Ejecuta el archivo en Chromium:

```powershell
npx playwright test 'tests\\saucedemo\\SauceDemoInventory.spec.ts' --project=chromium --workers=1
```

Abre el modo interactivo:

```powershell
npx playwright test --ui 'tests\\saucedemo\\SauceDemoInventory.spec.ts'
```

Depura el archivo:

```powershell
npx playwright test --debug 'tests\\saucedemo\\SauceDemoInventory.spec.ts'
```

En PowerShell se usan comillas simples y **doble barra invertida** en el filtro porque Playwright trata la ruta del argumento como una expresión regular. Una sola barra, como `tests\saucedemo\...`, puede interpretarse como una secuencia especial y no encontrar tests.

Resultado esperado con el project Chromium: **5 tests en 1 archivo**. Si ejecutas varios projects, Playwright repetirá cada test en cada navegador seleccionado.

## 7. Problemas comunes

| Problema | Qué revisar |
|---|---|
| `No tests found` | Comprueba nombre y ubicación del spec; usa el filtro con `\\` y `--list` |
| `authenticatedInventoryPage` no existe | Confirma que el fixture esté declarado en `saucedemo.fixture.ts` y que el spec importe ese `test` |
| No encuentra el project | Ejecuta `npx playwright test --list` y usa un nombre de project configurado |
| El precio no se puede convertir | Confirma que el texto conserve formato como `$29.99` |
| El producto no abre el detalle | Comprueba el locator y que el sitio haya cargado el inventario |
| La aserción del detalle encuentra varios elementos | Usa los locators específicos del detalle en `SauceProductDetailPage`, no los de las tarjetas del inventario |

## Checklist final

- [ ] Creé `tests/saucedemo/SauceDemoInventory.spec.ts`.
- [ ] El fixture de inventario inicia sesión y espera que la página esté lista.
- [ ] `getInventoryProducts` une los nombres y precios mediante su índice.
- [ ] Entiendo qué contiene cada objeto de la lista.
- [ ] Los ciclos `for` comparan cada elemento con el siguiente.
- [ ] Probé orden A-Z, precio alto-bajo y precio bajo-alto.
- [ ] El detalle usa `SauceProductDetailPage`.
- [ ] Playwright descubre cinco tests y la ejecución termina correctamente.
