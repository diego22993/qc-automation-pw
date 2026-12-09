import { expect, test } from "@playwright/test";
import { BookingResultsPage } from "../../pages/Booking-Tarea/BookingResultsPage";
import { BookingSearchPage } from "../../pages/Booking-Tarea/BookingSearchPage";
import { ADULTOS, DESTINO, checkIn, checkOut } from "./bookingTareaData";

test.describe("Actividad 2 - Filtros y resultados", { tag: ["@booking", "@actividad2"] }, () => {
  test("Aplicar cancelación gratuita y puntuación 8+ mantiene resultados", async ({ page }) => {
    const searchPage = new BookingSearchPage(page);
    const resultsPage = new BookingResultsPage(page);

    await test.step("Paso 1: Reutilizar la búsqueda de la Actividad 1", async () => {
      await searchPage.goto();
      await searchPage.searchDestination(DESTINO, checkIn, checkOut, ADULTOS);
    });

    await test.step("Paso 2: Aplicar cancelación gratuita", async () => {
      await resultsPage.applyFreeCancellationFilter();
    });

    await test.step("Paso 3: Aplicar puntuación 8+ (Muy bien)", async () => {
      await resultsPage.applyRatingFilter();
    });

    await test.step("Paso 4: Validar que hay resultados", async () => {
      expect(await resultsPage.getResultsCount()).toBeGreaterThan(0);
    });
  });
});
