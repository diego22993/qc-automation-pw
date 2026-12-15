# qc-automation-pw — Suite E2E de SauceDemo

Suite de pruebas end-to-end sobre [SauceDemo](https://www.saucedemo.com/) con **Playwright + TypeScript**, usando Page Object Model, fixtures y datos externos en JSON.

Este README cubre el alcance SauceDemo (TP final). El repositorio contiene además ejercicios de otros sitios (Booking, Practice) que no forman parte de este trabajo.

## Qué cubre el TP final

| Área | Spec | Qué verifica |
|---|---|---|
| Enlaces sociales | `tests/saucedemo/SauceDemoSocial.spec.ts` | X, Facebook y LinkedIn: destino (`href`), `target="_blank"`, apertura de pestaña nueva y regreso a SauceDemo |
| Compra desde JSON | `tests/saucedemo/SauceDemoCheckoutTest.spec.ts` | Por cada escenario del JSON: carrito, resumen, importes y pantalla de confirmación |
| Login e inventario | `SauceDemoClase6Test.spec.ts`, `SauceDemoInventory.spec.ts` | Base existente, sin cambios |

## Requisitos

- Node.js LTS
- Dependencias y navegador:

```powershell
npm ci
npx playwright install chromium
```

## Cómo ejecutar

| Comando | Para qué |
|---|---|
| `npm run test:saucedemo` | Todas las pruebas de SauceDemo (comando de referencia) |
| `npx playwright test tests/saucedemo --project=chromium` | Igual, sin filtrar por tag; es lo que ejecuta CI |
| `npx playwright test tests/saucedemo/SauceDemoSocial.spec.ts --project=chromium` | Solo enlaces sociales |
| `npx playwright test tests/saucedemo/SauceDemoCheckoutTest.spec.ts --project=chromium` | Solo carrito y checkout |
| `npm run test:ui:saucedemo` | Modo interactivo |
| `npm run debug:saucedemo` | Depuración |

Los tests se pueden filtrar por tag: `@social`, `@checkout`, `@cart`, `@inventory`, `@auth`, `@smoke`.

## Escenarios de compra (JSON)

Los datos de las compras están en `data/saucedemo-checkout-scenarios.json` y los lee `utils/saucedemo/checkoutScenarioProvider.ts`, que valida el formato. **El test no contiene datos de compra**: recorre los escenarios del JSON, en el orden en que aparecen, y genera los tests de cada uno.

| Escenario | Productos | Total esperado |
|---|---|---|
| checkout exitoso con dos productos | Backpack + Bike Light | $43.18 |
| checkout exitoso con remera y body | Bolt T-Shirt + Onesie | $25.90 |
| checkout exitoso con tres productos | Fleece Jacket + Red T-Shirt + Bike Light | $82.05 |

Para agregar un escenario basta con sumar un objeto al JSON con el mismo esquema (`scenario`, `products`, `customer`, `expected`), sin tocar el test. Los importes deben comprobarse en la aplicación antes de guardarlos (el impuesto es 8 % redondeado a dos decimales).

## Reporte

Tras una ejecución local se genera `playwright-report/`:

```powershell
npm run test:report
```

## Integración continua

El workflow `.github/workflows/playwright.yml`:

- se ejecuta al crear o actualizar un Pull Request hacia `main`, `master` o `develop`;
- instala dependencias y solo Chromium;
- ejecuta únicamente `tests/saucedemo`;
- publica `playwright-report/` como artefacto **aunque alguna prueba falle**;
- aparece como check del Pull Request (job *SauceDemo E2E*).

### Cómo consultar el reporte desde GitHub Actions

1. Abrir el Pull Request, pestaña **Checks**, y entrar al job *SauceDemo E2E* (o ir a **Actions** y elegir la ejecución).
2. Al final de la página de la ejecución, en **Artifacts**, descargar `playwright-report`.
3. Descomprimir el ZIP y abrirlo:

```powershell
npx playwright show-report ruta\a\la\carpeta-descomprimida
```

Para encontrar el primer error, el log del job muestra cada test con su resultado.

## Repetibilidad

- La variación se define en el JSON: cada registro trae su propia combinación de productos y datos de cliente. No hay datos aleatorios.
- Los registros se ejecutan siempre en el mismo orden.
- Cada test prepara su propio estado (login, carrito) y no depende de otro.
- Los enlaces sociales no cargan los sitios externos: las requests a X, Facebook y LinkedIn se interceptan con `context.route`, de modo que la prueba no depende de su disponibilidad. Solo se verifica el enlace y que se abra la pestaña nueva.
- No hay esperas fijas: se espera por condiciones visibles de la interfaz.
- La cuenta de SauceDemo (`standard_user`) es una credencial pública de demostración del sitio.

## Estructura (SauceDemo)

```text
pages/saucedemo/      Page Objects (Login, Inventory, ProductDetail, Cart, Checkout*, Header, Footer)
tests/saucedemo/      Specs
tests/fixtures/       Fixtures (sauceLoginPage, authenticatedInventoryPage)
utils/saucedemo/      Providers de datos y helpers
data/saucedemo-*.json Escenarios de login, checkout y catálogo de productos
```

## Limitaciones conocidas

- `npx tsc --noEmit` informa dos errores en `pages/booking/` (módulo `bookingModal` no encontrado). Son del ejercicio de Booking, ajenos a SauceDemo y previos a este trabajo.
