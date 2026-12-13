# Entrega Clase 4: Page Object Model y Custom Fixtures sobre Booking.com

## Resumen

Se automatizó un flujo de reserva en Booking.com con Playwright y TypeScript, aplicando el patrón **Page Object Model (POM)** y **Custom Fixtures**. Las cinco actividades son progresivas: cada spec reutiliza lo construido en la anterior.

| Actividad | Qué valida | Spec |
|---|---|---|
| 1. Búsqueda | Destino, fechas y personas; llegada a `/searchresults` | `tests/booking/actividad1.spec.ts` |
| 2. Filtros | "Cancelación gratis" y "Muy bien: 8 o más"; el total baja con cada filtro y la grilla tiene resultados (> 0) | `tests/booking/actividad2.spec.ts` |
| 3. Nueva pestaña | La ficha se abre en otra pestaña, capturada con `context.waitForEvent('page')`, y su título corresponde al alojamiento elegido | `tests/booking/actividad3.spec.ts` |
| 4. Checkout negativo | Con Nombre, Apellido y Email vacíos el formulario no avanza y muestra las validaciones HTML5 y las de Booking | `tests/booking/actividad4.spec.ts` |
| 5. Custom Fixtures | Los cuatro specs reciben los Page Objects ya creados desde `bookingFixtures.ts` | `tests/fixtures/bookingFixtures.ts` |

## Cómo ejecutar

```bash
npm install
npx playwright install chromium
npm run test:booking        # corre los tests con tag @booking
npm run test:report         # abre el reporte HTML con pasos y capturas
```

Para verlo en el navegador: `npm run test:booking -- --headed`.

## Resultado

- **`npm run test:booking`:** 4 de 4 aprobados en paralelo (33 s), y 8 de 8 aprobados en ejecución secuencial repitiendo cada test dos veces (`--repeat-each=2 --workers=1`).
- **`npx tsc --noEmit`:** sin errores.
- **Reporte:** `playwright-report/index.html` (se abre con `npm run test:report`).

## Organización del proyecto

```
pages/booking/
  BookingBasePage.ts      Clase base: guarda la Page, navega y cierra cookies y modal de login
  bookingModal.ts         Cierre del modal de "Iniciar sesión" (compartido por todas las páginas)
  BookingSearchPage.ts    Home: destino, calendario, adultos, buscar
  BookingResultsPage.ts   Resultados: filtros, totales, conteo, abrir alojamiento en pestaña nueva
  BookingDetailPage.ts    Ficha del alojamiento: validar nombre, elegir habitación, reservar
  BookingCheckoutPage.ts  Formulario del huésped: envío vacío y validaciones
tests/fixtures/
  bookingFixtures.ts      Custom Fixtures: searchData, searchPage, searchResultsPage, checkoutPage
tests/booking/
  actividad1..4.spec.ts   Un spec por actividad, tag @booking
utils/booking/
  bookingDates.ts         Fechas futuras (siempre válidas, no se vencen)
  bookingSearchData.ts    Datos de búsqueda compartidos por todos los specs
```

### Page Objects

- **Herencia:** todas las páginas extienden `BookingBasePage`, que recibe la `Page` de Playwright y concentra el comportamiento común: navegar, aceptar cookies y cerrar el modal de inicio de sesión.
- **Localizadores privados:** cada página define sus localizadores en el constructor o como propiedades. Los specs no usan selectores: solo llaman métodos con nombres del negocio, como `searchDestination()`, `applyFreeCancellationFilter()`, `openFirstHotel()` y `submitEmptyForm()`.
- **Localizadores elegidos:** se priorizaron roles accesibles (`getByRole`), `data-testid` y atributos estables (`name="ss"`, `data-date`, `name="firstname"`), en lugar de clases CSS que Booking genera automáticamente.
- **Aserciones dentro del Page Object:** los métodos `expect…()` encapsulan validaciones reutilizables (`expectResultsPage()`, `expectHotelName()`, `expectRequiredErrors()`).
- **`test.step` en cada acción:** el reporte HTML muestra el flujo en lenguaje natural ("Ingresar destino…", "Aplicar filtro 'Cancelación gratis'", "Verificar validaciones de 'Email'").

### Custom Fixtures

`tests/fixtures/bookingFixtures.ts` extiende el `test` de Playwright con fixtures encadenadas:

| Fixture | Depende de | Entrega |
|---|---|---|
| `searchData` | — | Destino, fechas futuras, adultos y noches |
| `searchPage` | `page` | Home de Booking abierta |
| `searchResultsPage` | `searchPage`, `searchData` | Grilla con la búsqueda de la Actividad 1 ya hecha |
| `checkoutPage` | `searchResultsPage` | Formulario del huésped (búsqueda → ficha en pestaña nueva → reservar) |

Ejemplo: la Actividad 4 quedó reducida a su objetivo.

```ts
test("no permite avanzar con Nombre, Apellido y Email vacíos", async ({ checkoutPage }) => {
  await checkoutPage.submitEmptyForm();
  await checkoutPage.expectFormNotSubmitted();
  await checkoutPage.expectRequiredErrors();
});
```

`BookingDetailPage` no es una fixture a propósito: su `Page` es la pestaña nueva, que recién existe cuando el test hace clic en el alojamiento. Por eso, en la Actividad 3 se instancia dentro del test con la referencia devuelta por `context.waitForEvent('page')`, que es justamente lo que esa actividad evalúa.

## Ventajas encontradas

**POM**
- **Mantenimiento en un solo lugar:** Booking cambió textos durante el trabajo ("Cancelación gratuita" pasó a "Cancelación gratis", "Voy a reservar" a "Reservar"). Cada cambio se corrigió en un único Page Object y todos los specs siguieron funcionando.
- **Specs legibles:** los tests describen qué se prueba y no cómo se encuentra cada elemento.
- **Reutilización:** la búsqueda se escribió una vez y la usan las cuatro actividades. El cierre del modal de login, que afecta a todas las páginas, vive en un solo archivo.

**Custom Fixtures**
- **Menos código repetido:** ningún spec crea a mano `BookingSearchPage`, `BookingResultsPage` ni `BookingCheckoutPage`. La preparación (búsqueda, pestaña nueva, reservar) quedó fuera del cuerpo del test.
- **Cada test muestra solo su objetivo:** el de filtros empieza directamente en los filtros y el de checkout directamente en el formulario.
- **Composición:** las fixtures se apoyan unas en otras (`checkoutPage` usa `searchResultsPage`, que usa `searchPage`). Agregar un escenario nuevo es pedir la fixture del punto de partida.
- **Independencia:** Playwright crea las fixtures para cada test, así que los tests no comparten estado y pueden correr en paralelo.

## Evidencias

- **Capturas:** `playwright.config.ts` tiene `screenshot: { mode: 'on', fullPage: true }`. Cada test adjunta en el reporte una captura de página completa al terminar, una por cada pestaña abierta. Las Actividades 3 y 4 tienen dos: resultados y ficha o checkout. En la Actividad 4 se ve el aviso "Rellena todos los campos obligatorios para continuar" y los campos en rojo con sus mensajes.
- **Anotaciones en el reporte:**
  - Actividad 2: totales de cada paso. En una ejecución: 1.635 sin filtros → 1.425 con cancelación gratis → 872 con ambos filtros, y 25 tarjetas en la grilla.
  - Actividad 3: nombre y URL del alojamiento abierto.
  - Actividades 1 a 4: la limitación de la página de ciudad (ver abajo), cuando ocurre.
- **Pasos:** cada test muestra en el reporte el árbol de `test.step`.

## Limitaciones encontradas

Booking.com es un sitio real, con cambios frecuentes y protecciones contra automatización. Se documentan los inconvenientes y cómo se resolvieron:

1. **Redirección a la página de ciudad (`/city/…`) en lugar de `/searchresults`.** Al buscar una ciudad, Booking redirige siempre a una página de presentación de la ciudad sin grilla de resultados. Se comprobó con varias variantes:
   - eligiendo la sugerencia del autocompletado;
   - escribiendo el destino como texto libre y usando "Buscar";
   - escribiendo el destino como texto libre y usando Enter (en un caso Booking eligió otra ciudad, "Buenos Aires");
   - entrando directo a `/searchresults` con `dest_type=city`.

   El botón "Buscar" de esa página vuelve a cargar la misma página. **Solución:** el formulario (destino, fechas, personas) se completa por la interfaz. Si Booking redirige a la página de ciudad, se verifica que conserve el destino y se abre `/searchresults?ss=<destino>&checkin=…&checkout=…&group_adults=…` con los mismos datos. Queda registrado como anotación `limitación` en el reporte.

2. **Modal de "Iniciar sesión" que aparece en cualquier momento.** Al cerrarlo mientras se escribe, Booking borra el campo destino. Además, el clic para cerrarlo a veces se traba y bloquea las demás acciones. **Solución:** `addLocatorHandler` con clic limitado a 5 s, `Escape` como alternativa y `noWaitAfter: true`. Ingresar el destino se reintenta con `toPass` hasta que aparece la sugerencia.

3. **Verificación anti-bot y lentitud del sitio.** A veces la home pasa por una URL `?chal_t=…` antes de cargar. A veces `/searchresults` tarda más de 5 s en mostrar la grilla, sobre todo con tests en paralelo. **Solución:** margen de 30 s en la primera carga y timeout de 120 a 150 s por test. Para la grilla, 20 s de espera y, si no aparece, una recarga de la página, registrada como anotación `limitación` en el reporte.

4. **Filtros ignorados si se hace clic antes de que la página termine de cargar.** **Solución:** el clic se reintenta hasta que el filtro aparece en la URL (`nflt=fc=2`, `nflt=review_score=80`). Después se espera a que cambie el total "N alojamientos encontrados", que Booking actualiza por AJAX (`POST /dml/graphql`).

5. **Botón del checkout trabado en "Cargando".** Si se envía el formulario antes del evento `load`, el botón queda en "Cargando" y no aparecen validaciones. **Solución:** se espera `waitForLoadState('load')` antes de interactuar.

6. **Detalles del sitio que obligaron a ajustar los localizadores:**
   - el botón del calendario dice **"Mes siquiente"** (error de tipeo de Booking);
   - el checkout tiene inputs ocultos duplicados con el mismo `name` (se filtran por visibles);
   - las fechas no siempre viajan en la URL de resultados, por eso se validan sobre la pantalla ("5 noches, 2 adultos").

7. **Datos que cambian entre ejecuciones.** El primer alojamiento de la grilla y los totales varían. Por eso los tests no comparan contra valores fijos: leen el nombre o el total en el momento y lo validan en el paso siguiente.

8. **Alcance del checkout.** Booking también marca como obligatorio el teléfono ("Introduce tu número de teléfono"). No se valida porque el enunciado pide Nombre, Apellido y Email. El flujo no avanza más allá del formulario: no se crea ninguna reserva.

## Uso de IA

El código se desarrolló con asistencia de IA. Todo se revisó y validó ejecutando las pruebas contra el sitio real varias veces seguidas, en modo visible y en paralelo. Las limitaciones anteriores se investigaron con scripts de prueba aparte antes de cambiar el código.
