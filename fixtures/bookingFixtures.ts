import { test as base } from "@playwright/test";
import { BookingCheckoutPage } from "../pages/Booking-Tarea/BookingCheckoutPage";
import { BookingResultsPage } from "../pages/Booking-Tarea/BookingResultsPage";
import { BookingSearchPage } from "../pages/Booking-Tarea/BookingSearchPage";

type BookingFixtures = {
  searchPage: BookingSearchPage;
  searchResultsPage: BookingResultsPage;
  checkoutPage: BookingCheckoutPage;
};

// Cada fixture recibe el `page` del test y entrega el Page Object ya creado.
export const test = base.extend<BookingFixtures>({
  searchPage: async ({ page }, use) => {
    await use(new BookingSearchPage(page));
  },
  searchResultsPage: async ({ page }, use) => {
    await use(new BookingResultsPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new BookingCheckoutPage(page));
  },
});

export { expect } from "@playwright/test";
