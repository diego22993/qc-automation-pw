
# Clase 7 - Multibrowser y Paralelismo con Playwright

## 1. Objetivo

Implementar y validar la ejecución de pruebas automatizadas
utilizando múltiples navegadores y diferentes cantidades
de workers en Playwright.

Se reutilizó la arquitectura modular desarrollada en la
Clase 6 para SauceDemo, utilizando TypeScript, Page Object
Model (POM) y Custom Fixtures.

## 2. Conceptos aplicados

- Parallel Testing.
- Workers.
- BrowserContext.
- Multibrowser Testing.
- Playwright Projects.
- Custom Fixtures.
- Aislamiento de pruebas.
- Debugging con Playwright Inspector.
- Generación de reportes HTML.

## 3. Arquitectura

Se reutilizaron los siguientes componentes de la Clase 6:

- BasePage.ts
- LoginPage.ts
- InventoryPage.ts
- users.ts
- sauceDemoFixtures.ts
- login.spec.ts
- inventory.spec.ts

No fue necesario duplicar los Page Objects ni los tests.

## 4. Configuración de Playwright

Se utilizaron tres projects:

- Chromium.
- Firefox.
- WebKit.

La cantidad de workers se configuró mediante la línea
de comandos para comparar diferentes ejecuciones.

## 5. Ejecución secuencial

```bash
npx playwright test tests/clase6 --project=chromium --workers=1
```

## 6. Ejecución en paralelo

### Dos workers

```bash
npx playwright test tests/clase6 --project=chromium --workers=2
```

### Cuatro workers

```bash
npx playwright test tests/clase6 --project=chromium --workers=4
```

## 7. Ejecución Multibrowser

### Firefox

```bash
npx playwright test tests/clase6 --project=firefox --workers=1
```

### WebKit

```bash
npx playwright test tests/clase6 --project=webkit --workers=1
```

### Multibrowser con dos workers

```bash
npx playwright test tests/clase6 --workers=2
```

### Multibrowser con cuatro workers

```bash
npx playwright test tests/clase6 --workers=4
```

## 8. Resultados de ejecución

| ID | Browser | Workers | Passed | Failed | Time |
|---|---|---:|---:|---:|---:|
| PAR01 | Chromium | 1 | 12 | 0 | 8.2 s |
| PAR02 | Chromium | 2 | 12 | 0 | 4.5 s |
| PAR03 | Chromium | 4 | 12 | 0 | 4.3 s |
| MB01 | Firefox | 1 | 12 | 0 | 9.8 s |
| MB02 | WebKit | 1 | 12 | 0 | 13.0 s |
| MB03 | Multibrowser | 2 | 36 | 0 | Por confirmar |
| MB04 | Multibrowser | 4 | 36 | 0 | 15.8 s (*) |
| DBG01 | Chromium | 1 | 1 | 0 | 15.1 s |

(*) Pendiente de confirmar la correspondencia del tiempo
con el reporte de cuatro workers.

Los tiempos corresponden a las ejecuciones registradas
durante la actividad.

## 9. Análisis de rendimiento

| Workers | Tiempo | Reducción |
|---:|---:|---:|
| 1 | 8.2 s | Referencia |
| 2 | 4.5 s | 45.1% |
| 4 | 4.3 s | 47.6% |

La ejecución con cuatro workers permitió reducir
el tiempo total en 3.9 segundos respecto de la
ejecución secuencial.

El incremento de dos a cuatro workers produjo una
mejora adicional de solamente 0.2 segundos.

Los resultados muestran que aumentar la cantidad de
workers no garantiza una mejora proporcional.

## 10. Matriz de compatibilidad

| Test Case | Chromium | Firefox | WebKit |
|---|---|---|---|
| TC01 - Login válido | PASS | PASS | PASS |
| TC02 - Usuario bloqueado | PASS | PASS | PASS |
| TC03 - Credenciales inválidas | PASS | PASS | PASS |
| TC04 - Username vacío | PASS | PASS | PASS |
| TC05 - Password vacío | PASS | PASS | PASS |
| TC06 - Acceso a Inventory | PASS | PASS | PASS |
| TC07 - Cantidad de productos | PASS | PASS | PASS |
| TC08 - Agregar un producto | PASS | PASS | PASS |
| TC09 - Agregar dos productos | PASS | PASS | PASS |
| TC10 - Ordenamiento por precio | PASS | PASS | PASS |
| TC11 - Acceso al carrito | PASS | PASS | PASS |
| TC12 - Aislamiento del carrito | PASS | PASS | PASS |

## 11. Debugging

Se ejecutó individualmente el escenario TC01
utilizando Playwright Inspector.

```bash
npx playwright test tests/clase6/login.spec.ts --project=chromium --grep "TC01" --debug
```

Resultado:

- Passed: 1.
- Failed: 0.
- Tiempo total: 15.1 segundos.

El tiempo de Debugging no se compara directamente
con las ejecuciones automáticas debido a las pausas
e interacciones manuales.

## 12. Evidencias

Los reportes HTML se almacenan en:

Clase7/evidencias/

Para generar reportes:

```bash
npx playwright test tests/clase6 --reporter=list,html
```

Para visualizar un reporte:

```bash
npx playwright show-report
```

Para conservar reportes independientes se utiliza
la variable PLAYWRIGHT_HTML_OUTPUT_DIR.

## 13. Conclusiones

- Se validó la compatibilidad funcional en Chromium,
  Firefox y WebKit.
- Se ejecutaron pruebas de manera secuencial y paralela.
- Los Custom Fixtures funcionaron correctamente.
- Se validó el aislamiento del carrito entre pruebas.
- No se detectaron fallos en los escenarios ejecutados.
- Se reutilizó la arquitectura modular de la Clase 6.
- Se redujo el tiempo de ejecución mediante workers.
- Se generaron reportes HTML como evidencia.

## 14. Limitaciones

Los tiempos pueden variar dependiendo de los recursos
del equipo, la red y la carga de los navegadores.

Las mediciones realizadas son orientativas y no
constituyen un benchmark controlado.

Queda pendiente verificar la totalidad de los
reportes guardados y confirmar algunos tiempos finales.

## 15. Tecnologías utilizadas

- Playwright.
- TypeScript.
- Node.js.
- Visual Studio Code.
- Git.
- GitHub.

## Autor

Vanesa Cecilia Rojo

Clase 7 - Test Automation Engineering
