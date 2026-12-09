# Tarea Booking.com con Page Object Model y Custom Fixtures

## 1. Introducción
Este trabajo automatiza flujos de Booking.com con Playwright y TypeScript aplicando el patrón **Page Object Model (POM)**. El objetivo es construir una arquitectura reutilizable y mantenible, y refactorizarla al final con **Custom Fixtures**.

## 2. Cómo se organizaron los Page Objects
El proyecto se divide en dos capas con responsabilidades distintas:

- **`tests/Booking-Tarea/`**: los escenarios (`actividad1` a `actividad5`). Solo contienen pasos (`test.step`) y aserciones (`expect`). No incluyen selectores.
- **`pages/Booking-Tarea/`**: un Page Object por pantalla, que encapsula los locators y las acciones.

| Clase | Responsabilidad |
|---|---|
| `BookingBasePage` | Superclase `abstract`. Guarda la instancia `page` (`protected`), la navegación y el cierre de popups y cookies con `addLocatorHandler`. |
| `BookingSearchPage` | Búsqueda por destino, rango de fechas y cantidad de personas. |
| `BookingResultsPage` | Filtros (cancelación gratuita, puntuación 8+), conteo de resultados y apertura de un alojamiento. |
| `BookingDetailPage` | Ficha del alojamiento, que Booking abre en una pestaña nueva. |
| `BookingCheckoutPage` | Formulario de datos del huésped y sus validaciones. |

Principios de POO aplicados:
- **Herencia:** todas las páginas extienden `BookingBasePage` y no repiten la lógica común.
- **Encapsulamiento:** los locators son `private readonly`.
- **Abstracción:** el test invoca métodos con nombre de negocio, como `searchDestination()`, y no conoce el DOM.

**Manejo de pestañas nuevas:** `openFirstHotel()` captura la pestaña con `context().waitForEvent('page')` antes de hacer clic, y devuelve esa nueva `Page`. Con ella se crea un `BookingDetailPage`. Un Page Object corresponde a una `Page`.

**Datos:** `bookingTareaData.ts` concentra destino, adultos y fechas. El destino se cambia con la variable `BOOKING_DESTINO`, sin editar los tests.

## 3. Cómo y por qué se usan Custom Fixtures
`fixtures/bookingFixtures.ts` extiende el `test` de Playwright con `test.extend`. Define tres fixtures: `searchPage`, `searchResultsPage` y `checkoutPage`. Cada una recibe el `page` del test y entrega el Page Object ya creado.

```ts
// Antes (Actividades 1 a 4): instanciación manual
const searchPage = new BookingSearchPage(page);

// Después (Actividad 5): el objeto llega listo
test("...", async ({ searchPage, searchResultsPage }) => { ... });
```

Se usan para no repetir `new PageObject(page)` en cada prueba y para centralizar la creación de los objetos. Si cambia un constructor, se modifica en un único lugar.

## 4. Ventajas encontradas
**Con POM**
- No hay duplicación de código (principio DRY).
- Un cambio en la interfaz se corrige en una sola clase.
- Los tests se leen como pasos de negocio.
- Cada capa tiene una responsabilidad clara.

**Con Custom Fixtures**
- Los tests son más cortos y limpios.
- La creación de objetos se reutiliza.
- Se pueden agregar nuevos Page Objects sin modificar los tests existentes.

## 5. Por qué fallaron las actividades 2 a 5
**Causa.** Después de buscar, Booking responde con un `301` desde `/searchresults?...` hacia `/city/<país>/<ciudad>.es.html`. Esa landing no tiene la grilla de resultados (`property-card`) ni los checkboxes de filtro que usan los Page Objects.

**Evidencia de que no es un error de código**
- La petición enviada es correcta: incluye `checkin`, `checkout`, `group_adults=2` y `dest_id`.
- La redirección la decide el servidor. Ocurrió con Córdoba, Madrid, Barcelona, Buenos Aires, Miami y Mar del Plata, en modo headless y headed.
- La Actividad 1 pasa: la búsqueda funciona y llega a una pantalla de resultados, aceptando `/searchresults` o `/city/`.

**Efecto en cadena.** Las actividades 2 a 5 dependen de la grilla, por lo que todas se detienen en el mismo punto, con el mensaje *"Booking redirigió a la landing /city/ (sin grilla de resultados)"*. Los locators de esas actividades no pudieron validarse contra una grilla real.

## 6. Cómo se podría haber resuelto
No se intentó evadir la detección de Booking, porque no es el objetivo de la tarea. Las alternativas, de la más recomendable a la menos, son:

1. **Usar un entorno de práctica estable.** La consigna indica que las actividades se realizan sobre los flujos disponibles en el entorno de práctica. Con un sitio que no redirija, los Page Objects funcionarían sin cambios.
2. **Adaptar los Page Objects a la landing `/city/`.** Esa página ofrece los filtros como enlaces y botones "Ver disponibilidad". Es viable, pero deja de cumplir la consigna de filtros por checkbox.
3. **Interceptar la red con `page.route`.** Se simularían respuestas de `searchresults` con datos controlados. Valida la lógica de los Page Objects, pero no prueba el sitio real.
4. **Usar una sesión autenticada (`storageState`).** Podría cambiar la respuesta de Booking, pero no está garantizado y requiere credenciales.
5. **Documentar la limitación con evidencia**, como indica la consigna. Es lo que se hizo.

---

## 7. Texto completo para subir a Classroom

**Breve explicación**

Separé el proyecto en dos capas: `tests/Booking-Tarea` contiene los escenarios y las aserciones, y `pages/Booking-Tarea` encapsula los locators y las acciones de cada pantalla. `BookingBasePage` es la superclase abstracta: guarda la instancia `page`, la navegación y el manejo de popups y cookies. `BookingSearchPage`, `BookingResultsPage`, `BookingDetailPage` y `BookingCheckoutPage` la extienden, por lo que no repiten código. Los locators son `private readonly` y los métodos tienen nombres de negocio (`searchDestination`, `applyFreeCancellationFilter`, `submitEmptyForm`), de modo que los tests no conocen el DOM. Cuando Booking abre un hotel en una pestaña nueva, `openFirstHotel()` la captura con `context().waitForEvent('page')` antes del clic y con esa nueva `Page` se crea un `BookingDetailPage`.

En la Actividad 5 usé Custom Fixtures. El archivo `fixtures/bookingFixtures.ts` extiende `test` con `test.extend` y entrega `searchPage`, `searchResultsPage` y `checkoutPage` ya creados a partir del `page` de cada prueba. Así se evita escribir `new PageObject(page)` en cada test y la creación de los objetos queda en un solo lugar.

Ventajas con POM: no hay duplicación de código, un cambio de interfaz se corrige en una sola clase, los tests se leen como pasos de negocio y cada capa tiene una responsabilidad clara. Ventajas con Custom Fixtures: los tests son más cortos y limpios, la creación de objetos se reutiliza y se pueden sumar nuevos Page Objects sin modificar los tests existentes.

**Limitaciones encontradas**

La Actividad 1 pasa. Las actividades 2 a 5 fallan porque, después de buscar, Booking responde con un `301` de `/searchresults` a la landing `/city/<país>/<ciudad>`, que no tiene la grilla de resultados (`property-card`) ni los filtros por checkbox. La petición enviada es correcta (incluye `checkin`, `checkout`, `group_adults` y `dest_id`) y la redirección ocurrió con Córdoba, Madrid, Barcelona, Buenos Aires, Miami y Mar del Plata, tanto en modo headless como headed. Como las actividades 2 a 5 dependen de esa grilla, todas se detienen en el mismo punto con el mensaje "Booking redirigió a la landing /city/ (sin grilla de resultados)", y sus locators no pudieron validarse contra una grilla real. No se intentó evadir la detección de Booking. Se adjuntan capturas del reporte HTML como evidencia. Alternativas de solución: usar un entorno de práctica estable, adaptar los Page Objects a la landing `/city/`, simular las respuestas con `page.route`, o usar una sesión autenticada.
