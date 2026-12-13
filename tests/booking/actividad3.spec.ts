import { BookingDetailPage } from "../../pages/booking/BookingDetailPage";
import { expect, test } from "../fixtures/bookingFixtures";

test.describe("Actividad 3 - Manejo de nuevas pestañas", () => {
  test.describe.configure({ timeout: 120_000 });

  test(
    "abre el primer alojamiento en una pestaña nueva y valida su nombre",
    { tag: "@booking" },
    async ({ page, context, searchResultsPage }) => {
      const pagesBefore = context.pages().length;

      // openFirstHotel() captura la pestaña con context.waitForEvent("page").
      const { page: hotelPage, hotelName } =
        await searchResultsPage.openFirstHotel();

      await test.step("Verificar que se abrió una pestaña nueva", async () => {
        expect(hotelPage).not.toBe(page);
        expect(context.pages()).toHaveLength(pagesBefore + 1);
        await expect(page).toHaveURL(/\/searchresults/);
      });

      // BookingDetailPage no es fixture: su Page (la pestaña nueva) recién
      // existe durante el test, así que se instancia acá.
      const detailPage = new BookingDetailPage(hotelPage);
      await detailPage.expectHotelName(hotelName);

      test.info().annotations.push({
        type: "alojamiento",
        description: `${hotelName} → ${hotelPage.url().split("?")[0]}`,
      });
    },
  );
});
