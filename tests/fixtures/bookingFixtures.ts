import { test as base, expect } from "@playwright/test";
import { BookingCheckoutPage } from "../../pages/booking/BookingCheckoutPage";
import { BookingDetailPage } from "../../pages/booking/BookingDetailPage";
import { BookingResultsPage } from "../../pages/booking/BookingResultsPage";
import { BookingSearchPage } from "../../pages/booking/BookingSearchPage";
import {
  defaultBookingSearch,
  type BookingSearchData,
} from "../../utils/booking/bookingSearchData";

type BookingFixtures = {
  /** Datos de la búsqueda compartida (destino, fechas futuras, adultos). */
  searchData: BookingSearchData;
  /** Home de Booking.com ya abierta, lista para buscar. */
  searchPage: BookingSearchPage;
  /** Grilla de resultados de la búsqueda de searchData (Actividad 1 hecha). */
  searchResultsPage: BookingResultsPage;
  /**
   * Formulario de datos del huésped: busca, abre el primer alojamiento en la
   * pestaña nueva y reserva una habitación. Vive en esa pestaña nueva.
   */
  checkoutPage: BookingCheckoutPage;
};

export const test = base.extend<BookingFixtures>({
  searchData: async ({}, use) => {
    await use(defaultBookingSearch());
  },

  searchPage: async ({ page }, use) => {
    const searchPage = new BookingSearchPage(page);
    await searchPage.goto();
    await use(searchPage);
  },

  searchResultsPage: async ({ page, searchPage, searchData }, use) => {
    const { destination, checkIn, checkOut, adults } = searchData;

    await searchPage.searchDestination(destination, checkIn, checkOut, adults);
    await searchPage.expectResultsPage();

    await use(new BookingResultsPage(page));
  },

  checkoutPage: async ({ searchResultsPage }, use) => {
    const { page: hotelPage, hotelName } =
      await searchResultsPage.openFirstHotel();

    const detailPage = new BookingDetailPage(hotelPage);
    await detailPage.expectHotelName(hotelName);
    await detailPage.reserveRoom();

    const checkoutPage = new BookingCheckoutPage(hotelPage);
    await checkoutPage.expectLoaded();

    await use(checkoutPage);
  },
});

export { expect };
