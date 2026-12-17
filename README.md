# SauceDemo: pruebas automatizadas del flujo de compra

Trabajo práctico integrador desarrollado sobre la suite del curso con
**Playwright y TypeScript**. Las pruebas recorren [SauceDemo](https://www.saucedemo.com/)
desde el inicio de sesión hasta la confirmación de compra, e incluyen la
verificación de los enlaces sociales del footer.

La implementación combina **Page Object Model (POM)** para las interacciones,
**fixtures** para la preparación de las pruebas y **Data Driven Testing** para
ejecutar escenarios definidos mediante datos. Los bloques `test.step()` organizan
las acciones y validaciones en el reporte.

## Qué cubre la suite

| Área | Comprobaciones |
| --- | --- |
| Autenticación | Acceso válido y mensajes de error de login usando los escenarios existentes. |
| Inventario | Productos disponibles, ordenamiento por nombre y precio, y acceso al detalle. |
| Carrito | Agregado y eliminación de productos, cantidad de artículos y contenido esperado. |
| Checkout | Tres escenarios JSON con combinaciones y clientes distintos; productos en carrito y resumen, subtotal, impuesto, total y pantalla de confirmación. |
| Redes sociales | Destinos de X, Facebook y LinkedIn, apertura de otra pestaña, cierre y regreso a SauceDemo. |

Los enlaces sociales se comprueban mediante su `href`, `target` y apertura de
pestaña. No se valida el contenido ni se exige una URL final de los sitios externos.
Las expectativas sociales se mantienen en una tabla tipada dentro del spec;
los datos de compra se leen del JSON mediante el provider existente.

El alcance del TP se limita a SauceDemo. Las secciones de Booking y Practice
pertenecen a otros ejercicios del repositorio. No se incluyen pagos reales,
pruebas de carga, despliegues ni una matriz de navegadores.

## Organización del código

Vista de los archivos principales de SauceDemo; se agrupan las secciones ajenas
al trabajo para facilitar la lectura.

```text
.
├── .github/
│   └── workflows/
│       └── playwright.yml                  # Ejecución de SauceDemo en GitHub Actions
├── data/
│   ├── saucedemo-login-scenarios.json       # Casos de autenticación
│   ├── saucedemo-checkout-scenarios.json    # Productos, clientes e importes esperados
│   └── ...                                 # Datos de otros ejercicios
├── pages/
│   ├── saucedemo/
│   │   ├── SauceLoginPage.ts                # Acceso a la aplicación
│   │   ├── SauceHeader.ts                   # Cabecera y navegación compartida
│   │   ├── SauceInventoryPage.ts            # Catálogo y selección de productos
│   │   ├── SauceProductDetailPage.ts        # Detalle individual
│   │   ├── SauceCartPage.ts                 # Carrito de compras
│   │   ├── SauceCheckoutInformationPage.ts  # Datos del comprador
│   │   ├── SauceCheckoutOverviewPage.ts     # Resumen del pedido
│   │   ├── SauceCheckoutComplete.ts         # Confirmación de compra
│   │   └── SauceSocialLinksPage.ts          # Enlaces sociales del footer
│   ├── booking/                            # Ejercicios fuera del alcance del TP
│   └── practice/                           # Ejercicios fuera del alcance del TP
├── tests/
│   ├── fixtures/
│   │   └── saucedemo.fixture.ts             # Preparación reutilizable de sesiones
│   ├── saucedemo/
│   │   ├── SauceDemoClase6Test.spec.ts      # Pruebas de login
│   │   ├── SauceDemoInventory.spec.ts       # Pruebas del inventario
│   │   ├── SauceDemoCheckoutTest.spec.ts    # Carrito y compras basadas en JSON
│   │   └── SauceDemoSocialLinks.spec.ts     # Una prueba por red social
│   └── practice/                           # Otros ejercicios
├── utils/
│   ├── saucedemo/
│   │   ├── loginScenarioProvider.ts         # Lectura y validación de datos de login
│   │   └── checkoutScenarioProvider.ts      # Lectura y validación de compras
│   ├── booking/
│   └── practice/
├── docs/                                   # Guías de apoyo del proyecto
├── uml/                                    # Diagramas
├── playwright.config.ts                    # Navegador, reporte y opciones de CI
├── tsconfig.json                           # Configuración de TypeScript
├── package.json                            # Dependencias y scripts npm
├── package-lock.json                       # Versiones para instalación reproducible
└── README.md
```

## Preparación y ejecución local

Se necesita Node.js con npm. Ejecutar los comandos desde la raíz del proyecto.

```sh
npm ci
npx playwright install chromium
npx playwright test tests/saucedemo --project=chromium
npx playwright show-report
```

Para trabajar con un spec en particular o revisar sus pasos en modo UI:

```sh
# Carrito y checkout
npx playwright test tests/saucedemo/SauceDemoCheckoutTest.spec.ts

# Redes sociales
npx playwright test tests/saucedemo/SauceDemoSocialLinks.spec.ts

# Modo interactivo para las pruebas de SauceDemo
npx playwright test tests/saucedemo --ui
```

También está disponible `npm run test:saucedemo`, que selecciona las pruebas
con la etiqueta `@saucedemo`. El comando de CI selecciona directamente la carpeta.

El reporte local se genera en `playwright-report/`. Esa carpeta y `test-results/`
son salidas de ejecución ignoradas por Git y pueden reemplazarse al volver a
ejecutar las pruebas; conviene copiarlas si se necesita conservar una evidencia.

## Datos y repetibilidad

En PowerShell, si la politica de scripts bloquea los wrappers `.ps1`, usar
`npm.cmd` y `npx.cmd` en lugar de `npm` y `npx`.

Los escenarios de checkout estan en `data/saucedemo-checkout-scenarios.json`.
El provider existente carga los registros en el orden del archivo y genera las
pruebas con sus productos, clientes e importes esperados. No hay seleccion
aleatoria; cada prueba utiliza una sesion independiente. La ejecucion paralela
local puede cambiar el orden de finalizacion. En CI se utiliza un worker.

## GitHub Actions y Pull Request manual

El workflow existente `.github/workflows/playwright.yml` instala dependencias
con `npm ci`, instala Chromium con sus dependencias de sistema y ejecuta solo
`tests/saucedemo`. El reporte HTML se sube como artefacto `playwright-report`
durante 30 dias, tambien cuando falla una prueba, salvo que se cancele el workflow.
El fallo del test sigue dejando el check en rojo: no se ocultan errores.

1. Confirmar y subir los cambios del workflow y este README a
   `feature/trabajo-integrador-cordon`.
2. En GitHub, abrir manualmente un Pull Request con **base: develop** y
   **compare: feature/trabajo-integrador-cordon**. No seleccionar main como base
   para esta entrega, siguiendo el manual del curso.
3. Revisar el diff, completar la descripcion y asignar revisores segun el curso.
4. En Checks o Actions, abrir la ejecucion **SauceDemo Tests**. Se ejecuta al abrir,
   actualizar con nuevos commits o reabrir un PR hacia develop, main o master.
5. Al terminar, descargar `playwright-report` desde Artifacts y descomprimirlo.
   Abrirlo con `npx playwright show-report RUTA_A_LA_CARPETA_DESCOMPRIMIDA`.
6. Guardar evidencia del check exitoso y del reporte para la entrega.

El workflow también se ejecuta ante pushes a `develop`, `main` o `master`.
Un push a la rama de trabajo sin un PR abierto no activa este workflow.

La validacion local no demuestra que GitHub Actions haya corrido. La evidencia
de CI se obtiene despues de crear el PR. Si GitHub informa conflictos o solicita
autorizacion para ejecutar Actions, resolver esa condicion antes de validar el check.
La aprobacion y el merge se realizan manualmente despues de revisar los resultados.

## Estado de validación

El 17 de diciembre de 2026 se ejecutó localmente el comando de CI con `CI=true`:
**24 pruebas aprobadas en Chromium**, usando un worker. Este total comprende
3 pruebas de login, 6 de inventario, 12 de carrito/checkout y 3 de redes sociales.

La comprobación del check y del artefacto en GitHub Actions permanece pendiente
de publicar el workflow actualizado y abrir el Pull Request manualmente.
