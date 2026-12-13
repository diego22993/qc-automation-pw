import { expect, test } from "../fixtures/bookingFixtures";

test.describe("Actividad 1 - Búsqueda de alojamientos con POM", () => {
  // Booking.com es un sitio real y lento (challenge anti-bot, redirecciones).
  test.describe.configure({ timeout: 120_000 });

  test(
    "busca alojamiento por destino, fechas y personas",
    { tag: "@booking" },
    async ({ page, searchPage, searchData }) => {
      const { destination, adults, nights, checkIn, checkOut } = searchData;

      await searchPage.searchDestination(destination, checkIn, checkOut, adults);
      await searchPage.expectResultsPage();

      // Booking no siempre incluye fechas/personas en la URL (a veces las
      // guarda en sesión), por eso se validan sobre la pantalla de resultados.
      await test.step("Verificar destino, noches y personas en los resultados", async () => {
        await expect(
          page.getByRole("heading", {
            level: 1,
            name: new RegExp(`${destination}.*alojamientos encontrados`, "i"),
          }),
        ).toBeVisible();

        await expect(page.getByTestId("property-card").first()).toContainText(
          `${nights} noches, ${adults} adultos`,
        );
      });
    },
  );
});
