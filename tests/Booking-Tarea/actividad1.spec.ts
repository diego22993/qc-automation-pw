import { expect, test } from "@playwright/test";
import { BookingSearchPage } from "../../pages/Booking-Tarea/BookingSearchPage";
import { ADULTOS, DESTINO, checkIn, checkOut } from "./bookingTareaData";

test.describe("Actividad 1 - Búsqueda de alojamientos", { tag: ["@booking", "@actividad1"] }, () => {
  test("Buscar por destino, fechas y personas redirige a resultados", async ({ page }) => {
    const searchPage = new BookingSearchPage(page);

    await test.step("Paso 1: Abrir Booking", async () => {
      await searchPage.goto();
    });

    await test.step(`Paso 2: Buscar ${DESTINO}, 5 noches, ${ADULTOS} adultos`, async () => {
      await searchPage.searchDestination(DESTINO, checkIn, checkOut, ADULTOS);
    });

    await test.step("Paso 3: Verificar pantalla de resultados", async () => {
      await expect(page).toHaveURL(/\/(searchresults|city)/);
      await expect(page.getByRole("heading", { name: new RegExp(DESTINO, "i") }).first()).toBeVisible();
    });
  });
});
