import { test } from "@playwright/test";
import { BookingCheckoutPage } from "../../pages/Booking-Tarea/BookingCheckoutPage";
import { BookingDetailPage } from "../../pages/Booking-Tarea/BookingDetailPage";
import { BookingResultsPage } from "../../pages/Booking-Tarea/BookingResultsPage";
import { BookingSearchPage } from "../../pages/Booking-Tarea/BookingSearchPage";
import { ADULTOS, DESTINO, checkIn, checkOut } from "./bookingTareaData";

test.describe("Actividad 4 - Checkout negativo", { tag: ["@booking", "@actividad4"] }, () => {
  test("Enviar el formulario vacío muestra validaciones", async ({ page }) => {
    const searchPage = new BookingSearchPage(page);
    const resultsPage = new BookingResultsPage(page);

    await searchPage.goto();
    await searchPage.searchDestination(DESTINO, checkIn, checkOut, ADULTOS);

    const { page: hotelTab } = await resultsPage.openFirstHotel();
    // El formulario del huésped vive en la pestaña del hotel.
    await new BookingDetailPage(hotelTab).reserveRoom();

    const checkoutPage = new BookingCheckoutPage(hotelTab);

    await test.step("Paso 1: Enviar formulario sin Nombre, Apellido ni Email", async () => {
      await checkoutPage.submitEmptyForm();
    });

    await test.step("Paso 2: Verificar que no avanza y se muestran validaciones", async () => {
      await checkoutPage.expectRequiredErrors();
    });
  });
});
