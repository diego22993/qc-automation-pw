import { test } from "@playwright/test";
import { BookingDetailPage } from "../../pages/Booking-Tarea/BookingDetailPage";
import { BookingResultsPage } from "../../pages/Booking-Tarea/BookingResultsPage";
import { BookingSearchPage } from "../../pages/Booking-Tarea/BookingSearchPage";
import { ADULTOS, DESTINO, checkIn, checkOut } from "./bookingTareaData";

test.describe("Actividad 3 - Nueva pestaña", { tag: ["@booking", "@actividad3"] }, () => {
  test("Abrir un alojamiento en nueva pestaña y validar su nombre", async ({ page }) => {
    const searchPage = new BookingSearchPage(page);
    const resultsPage = new BookingResultsPage(page);

    await searchPage.goto();
    await searchPage.searchDestination(DESTINO, checkIn, checkOut, ADULTOS);

    const { page: hotelTab, hotelName } = await test.step(
      "Paso 1: Abrir el primer alojamiento y capturar la pestaña nueva",
      () => resultsPage.openFirstHotel(),
    );

    await test.step("Paso 2: Validar el título en la nueva pestaña", async () => {
      // Nueva instancia de Page Object asociada a la nueva referencia de Page.
      const detailPage = new BookingDetailPage(hotelTab);
      await detailPage.expectHotelName(hotelName);
    });
  });
});
