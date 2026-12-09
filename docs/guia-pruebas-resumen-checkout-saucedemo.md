# Guía práctica: pruebas del resumen de checkout en SauceDemo

## Objetivo

Usar la pantalla **Checkout: Overview** para comprobar que el resumen de la compra contiene los productos correctos y que los importes coinciden con el escenario.

Esta guía toma como referencia el HTML del resumen (`checkout_summary_container`) y el proyecto actual. La automatización no realiza pagos reales: SauceDemo es un sitio de práctica.

## Casos de prueba sugeridos

Para una primera práctica, elegir uno o dos casos. Todos deben poder ejecutarse de manera independiente.

| Prioridad | Caso | Qué comprueba |
|---|---|---|
| 1 | El resumen muestra los productos agregados | Nombres y cantidades iguales a las seleccionadas |
| 2 | Los importes del resumen son correctos | Subtotal, impuesto y total iguales a los valores esperados |
| 3 | El pago y envío informativos están visibles | Se muestran las etiquetas y valores de prueba |
| 4 | Finish confirma la compra de prueba | La acción termina en la página de confirmación |
| Opcional | Cancel vuelve al inventario | Abandona el resumen sin completar el checkout |

El proyecto ya tiene un test end-to-end que llega al resumen, comprueba los productos e importes y termina el checkout. Antes de crear pruebas nuevas, revisa `tests/saucedemo/SauceDemoCheckoutTest.spec.ts`; se pueden agregar comprobaciones al flujo existente para evitar duplicar tests que validen exactamente lo mismo.

## 1. Estructura del flujo

```text
login
  ↓
agregar productos al carrito
  ↓
abrir carrito
  ↓
Checkout
  ↓
completar información del cliente
  ↓
Continue
  ↓
Checkout: Overview (resumen)
  ├─ validar artículos y cantidades
  ├─ validar subtotal, tax y total
  └─ Finish → confirmación
```

Cada test debe preparar por sí mismo el estado necesario. No dependas de que otro test haya iniciado sesión o llenado el carrito.

## 2. Componentes que ya existen

| Archivo | Uso |
|---|---|
| `tests/saucedemo/SauceDemoCheckoutTest.spec.ts` | Orquesta el flujo de checkout |
| `pages/saucedemo/SauceInventoryPage.ts` | Agrega productos al carrito y abre el carrito |
| `pages/saucedemo/SauceCartPage.ts` | Comprueba los productos del carrito e inicia checkout |
| `pages/saucedemo/SauceCheckoutInformationPage.ts` | Completa datos de cliente |
| `pages/saucedemo/SauceCheckoutOverviewPage.ts` | Lee artículos e importes del resumen y pulsa Finish |
| `pages/saucedemo/SauceCheckoutComplete.ts` | Comprueba la confirmación |
| `utils/saucedemo/checkoutScenarioProvider.ts` | Lee y valida escenarios de compra |
| `data/saucedemo-checkout-scenarios.json` | Productos, cliente y resultados esperados |

En el test de resumen se usan el fixture `sauceLoginPage` y los Page Objects ya disponibles. La estructura de datos del provider tiene esta forma:

```ts
{
  scenario: string,
  products: string[],
  customer: {
    firstName: string,
    lastName: string,
    postalCode: string
  },
  expected: {
    subtotal: string,
    tax: string,
    total: string,
    confirmation: string
  }
}
```

El archivo de datos actual espera un checkout de dos productos con subtotal `$39.98`, impuesto `$3.20` y total `$43.18`. El fragmento HTML de ejemplo representa otros productos: `$15.99 + $7.99 = $23.98`, impuesto `$1.92` y total `$25.90`. Los valores cambian según los productos; usa el escenario JSON vigente, no copies los importes del HTML de ejemplo al escenario actual.

## 3. Selectores que se observan en el HTML

Usa atributos `data-test` estables y específicos de la pantalla:

| Dato o control | Selector |
|---|---|
| Contenedor del resumen | `[data-test="checkout-summary-container"]` |
| Cada artículo | `[data-test="inventory-item"]` |
| Cantidad de un artículo | `[data-test="item-quantity"]` |
| Nombre | `[data-test="inventory-item-name"]` |
| Precio unitario | `[data-test="inventory-item-price"]` |
| Pago | `[data-test="payment-info-value"]` |
| Envío | `[data-test="shipping-info-value"]` |
| Subtotal | `[data-test="subtotal-label"]` |
| Impuesto | `[data-test="tax-label"]` |
| Total | `[data-test="total-label"]` |
| Finish | `[data-test="finish"]` |
| Cancel | `[data-test="cancel"]` |

Los nombres/precios en este resumen son listas: habrá varios elementos con el mismo `data-test`. Para leerlos, usa locators de colección, como ya hace `SauceCheckoutOverviewPage`, en lugar de suponer que el selector encuentra uno solo.

## 4. Extender el Page Object para leer cantidades y datos de pago/envío

`pages/saucedemo/SauceCheckoutOverviewPage.ts` ya tiene métodos para leer el número y nombres de artículos, subtotal, impuesto y total. Para que las pruebas del resumen también puedan validar cantidades y las etiquetas de pago/envío, agrega los locators y métodos siguientes a la clase existente. Conserva los miembros que ya tiene.

### A. Declara los locators

Junto a las declaraciones de locators que ya existen:

```ts
private readonly cartItemQuantities: Locator;
private readonly paymentInformation: Locator;
private readonly shippingInformation: Locator;
```

Dentro del constructor, junto a las inicializaciones existentes:

```ts
this.cartItemQuantities = page.locator('[data-test="item-quantity"]');
this.paymentInformation = page.locator(
  '[data-test="payment-info-value"]',
);
this.shippingInformation = page.locator(
  '[data-test="shipping-info-value"]',
);
```

### B. Agrega métodos de lectura

```ts
async getItemQuantities(): Promise<string[]> {
  return this.cartItemQuantities.allTextContents();
}

async getPaymentInformation(): Promise<string> {
  return this.paymentInformation.innerText();
}

async getShippingInformation(): Promise<string> {
  return this.shippingInformation.innerText();
}
```

- `allTextContents()` devuelve una lista, por ejemplo `["1", "1"]`, con una cantidad por artículo.
- `innerText()` devuelve el texto de un único valor, por ejemplo `SauceCard #31337`.

Si prefieres que cada función tenga una sola responsabilidad, no agregues estos datos directamente a los métodos que ya leen el subtotal o el total.

## 5. Preparar el escenario hasta el resumen

Dentro del `for (const scenario of loadSauceDemoCheckoutScenarios())` del spec existente, prepara el flujo antes de crear `SauceCheckoutOverviewPage`:

```ts
await sauceLoginPage.login(
  validLoginScenario.username,
  validLoginScenario.password,
);
await sauceLoginPage.waitForInventoryPage();

const inventoryPage = new SauceInventoryPage(page);
for (const product of scenario.products) {
  await inventoryPage.addProductToCart(product);
}
await inventoryPage.openCart();

const cartPage = new SauceCartPage(page);
await cartPage.checkout();

const informationPage = new SauceCheckoutInformationPage(page);
await informationPage.fillDataAndContinue(
  scenario.customer.firstName,
  scenario.customer.lastName,
  scenario.customer.postalCode,
);

const overviewPage = new SauceCheckoutOverviewPage(page);
```

Este bloque aparece ya en `SauceDemoCheckoutTest.spec.ts`; reutiliza el patrón en el test nuevo si realmente necesitas otra prueba independiente. No copies credenciales en el spec: usa `validLoginScenario` y los escenarios existentes.

## 6. Caso 1: comprobar artículos y cantidades

Cuando el resumen está listo, compara los datos de la pantalla con el escenario:

```ts
const itemNames = await overviewPage.getItemNames();
const itemQuantities = await overviewPage.getItemQuantities();

expect(itemNames).toEqual(scenario.products);
expect(itemQuantities.length).toBe(scenario.products.length);

for (let index = 0; index < itemQuantities.length; index++) {
  // El índice relaciona la cantidad actual con el producto del mismo índice.
  expect(itemQuantities[index]).toBe("1");
}
```

### Cómo leer el `for`

- `index` inicia en cero, la primera posición de la lista.
- En cada vuelta avanza a la siguiente cantidad.
- `index < itemQuantities.length` evita leer fuera de la lista.
- En este escenario cada producto se agregó una vez, por eso se espera `"1"`.

Si cambias el escenario para permitir más unidades, el resultado esperado deberá incluir cantidades esperadas por producto, no asumir que todas son una.

## 7. Caso 2: comprobar subtotal, impuesto y total

El provider ya entrega los textos esperados. El caso básico puede verificar los tres valores sin hacer cálculo adicional:

```ts
expect(await overviewPage.getSubtotal()).toBe(
  scenario.expected.subtotal,
);
expect(await overviewPage.getTax()).toBe(scenario.expected.tax);
expect(await overviewPage.getTotal()).toBe(scenario.expected.total);
```

Para practicar estructuras de datos y cálculo, puedes leer los precios del resumen y sumar los artículos. Agrega en el Page Object:

```ts
private readonly itemPrices: Locator;
```

En el constructor:

```ts
this.itemPrices = page.locator('[data-test="inventory-item-price"]');
```

Método:

```ts
async getItemPrices(): Promise<string[]> {
  return this.itemPrices.allTextContents();
}
```

Luego, en el spec, convierte los textos a números y recórrelos:

```ts
const itemPrices = await overviewPage.getItemPrices();
let calculatedSubtotal = 0;

for (let index = 0; index < itemPrices.length; index++) {
  const priceText = itemPrices[index];

  if (!priceText) {
    throw new Error(`Falta el precio del artículo ${index + 1}.`);
  }

  const price = Number(priceText.replace("$", ""));
  calculatedSubtotal += price;
}

const expectedSubtotal = Number(
  scenario.expected.subtotal.replace("Item total: $", ""),
);

expect(calculatedSubtotal).toBe(expectedSubtotal);
```

Este ejemplo sirve porque cada producto del escenario se agrega una vez. Si el mismo producto puede aparecer más de una vez o tener una cantidad mayor, el cálculo debe multiplicar precio por cantidad.

El impuesto y total se comprueban contra los resultados esperados del escenario. No supongas una tasa fiscal universal: el sitio o la configuración podrían cambiar.

## 8. Caso 3: comprobar pago y envío informativos

El HTML compartido contiene valores de ejemplo. Se pueden verificar si forman parte del objetivo de la prueba:

```ts
expect(await overviewPage.getPaymentInformation()).toBe(
  "SauceCard #31337",
);
expect(await overviewPage.getShippingInformation()).toBe(
  "Free Pony Express Delivery!",
);
```

Para hacer la prueba menos frágil, confirma primero que el requisito realmente exige esos textos exactos. Si solo importa que se presenten, basta verificar que el locator esté visible; no acoples el test a contenido decorativo sin necesidad.

## 9. Caso 4: continuar a la confirmación

El test existente ya ejecuta `finish()` y verifica la confirmación. Mantén esta validación en el flujo end-to-end, sin duplicarla en otro test si no aporta un objetivo distinto:

```ts
await overviewPage.finish();

const completePage = new SauceCheckoutCompletePage(page);
await expect
  .poll(() => completePage.getCompleteHeaderText())
  .toBe(scenario.expected.confirmation);
```

Si la clase todavía no tiene un locator público para el encabezado, puedes exponer el locator o usar una aserción web-first dentro de la clase. `expect.poll` ya está usado en el spec actual; para los casos nuevos de este ejercicio, `toHaveText()` sobre un `Locator` es una opción más directa si el Page Object expone ese locator.

## 10. Cómo organizar los tests sin duplicar flujos

El archivo actual recorre escenarios JSON y crea varios tests por escenario. Para una práctica gradual:

1. Primero amplía el test existente `completa el checkout` para validar productos, cantidades e importes en el resumen.
2. Deja `Finish` y confirmación como la última parte de ese flujo.
3. Crea otro `test()` solo si comprueba un comportamiento distinto que amerita una ejecución independiente.
4. Si separas los tests, cada uno debe volver a preparar su propio login y carrito.
5. Evita un test por elemento HTML o por importe; agrupa las comprobaciones relacionadas con el objetivo del resumen.

Un buen primer alcance son **dos tests**:

- `muestra los productos y cantidades seleccionados`;
- `muestra subtotal, impuesto y total esperados`.

La información de pago/envío y Cancel son casos opcionales para una clase posterior.

## 11. Ejecución en PowerShell

Confirma que Playwright descubre el archivo:

```powershell
npx playwright test --list 'tests\\saucedemo\\SauceDemoCheckoutTest.spec.ts'
```

Ejecuta solo el archivo en Chromium:

```powershell
npx playwright test 'tests\\saucedemo\\SauceDemoCheckoutTest.spec.ts' --project=chromium --workers=1
```

Usa el nombre real de project que muestre `npx playwright test --list` si tu configuración difiere. En PowerShell el filtro del archivo se escribe entre comillas y con doble barra invertida.

## Problemas comunes

| Síntoma | Qué revisar |
|---|---|
| `No tests found` | Ruta, nombre del archivo, comillas y barras invertidas |
| No aparecen cantidades | Confirma el locator `[data-test="item-quantity"]` en el resumen |
| `toHaveText` encuentra varios elementos | Los artículos son una lista; usa `getItemNames()`/`getItemPrices()` o un locator específico |
| Los importes no coinciden | Confirma qué escenario JSON se ejecutó y no mezcles sus valores con los del HTML de ejemplo |
| El test depende de otro | Prepara login, carrito y checkout en cada test |
| El botón Finish no llega a confirmación | Revisa la navegación y el resultado observable; no agregues esperas fijas |

## Checklist de entrega

- [ ] El test llega a Checkout: Overview mediante el flujo de usuario.
- [ ] Compara nombres de artículos con `scenario.products`.
- [ ] Comprueba que cada artículo tenga una cantidad visible.
- [ ] Valida subtotal, impuesto y total con el escenario seleccionado.
- [ ] Los selectores del resumen están encapsulados en el Page Object.
- [ ] Si usa `for`, puedo explicar qué representa `index` y cómo avanza.
- [ ] Cada test puede ejecutarse por separado.
- [ ] No se realiza ninguna operación de pago real.

## Guía complementaria

- [Crear el spec del inventario de SauceDemo desde cero](./guia-crear-spec-inventario-saucedemo.md)
