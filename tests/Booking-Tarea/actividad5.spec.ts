// Mismos escenarios de las actividades 2 y 4, pero con Custom Fixtures:
// el test pide `searchPage`, `searchResultsPage` y `checkoutPage` y no usa `new`.
import { expect, test } from "../../fixtures/bookingFixtures";
import { BookingDetailPage } from "../../pages/Booking-Tarea/BookingDetailPage";
import { BookingCheckoutPage } from "../../pages/Booking-Tarea/BookingCheckoutPage";
import { ADULTOS, DESTINO, checkIn, checkOut } from "./bookingTareaData";


test.describe("Actividad 5 - Custom Fixtures", { tag: ["@booking", "@actividad5"] }, () => {
  test("Filtros y resultados usando fixtures", async ({ searchPage, searchResultsPage }) => {
    await searchPage.goto();
    await searchPage.searchDestination(DESTINO, checkIn, checkOut, ADULTOS);
    await searchResultsPage.applyFreeCancellationFilter();
    await searchResultsPage.applyRatingFilter();
    expect(await searchResultsPage.getResultsCount()).toBeGreaterThan(0);
  });

  test("Checkout vacío usando fixtures", async ({ searchPage, searchResultsPage }) => {
    await searchPage.goto();
    await searchPage.searchDestination(DESTINO, checkIn, checkOut, ADULTOS);

    const { page: hotelTab } = await searchResultsPage.openFirstHotel();
    await new BookingDetailPage(hotelTab).reserveRoom();

    // La pestaña del hotel es una Page distinta a la del fixture: se instancia a mano.
    const checkout = new BookingCheckoutPage(hotelTab);
    await checkout.submitEmptyForm();
    await checkout.expectRequiredErrors();
  });
});
