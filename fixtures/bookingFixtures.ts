import { test as base } from '@playwright/test';
import { BookingSearchPage } from '../pages/booking/BookingSearchPage';
import { BookingResultsPage } from '../pages/booking/BookingResultsPage';
import { BookingDetailPage } from '../pages/booking/BookingDetailPage';
import { BookingCheckoutPage } from '../pages/booking/BookingCheckoutPage';

// Declaramos qué fixtures nuevas vamos a tener y de qué tipo es cada una
type BookingFixtures = {
    searchPage: BookingSearchPage;
    searchResultsPage: BookingResultsPage;
    detailPage: BookingDetailPage;
    checkoutPage: BookingCheckoutPage;
};

// Extendemos el "test" de Playwright con nuestras fixtures.
// Cada fixture recibe la "page" de Playwright, crea el Page Object
// y se lo entrega al test con "use(...)".
export const test = base.extend<BookingFixtures>({
    searchPage: async ({ page }, use) => {
        await use(new BookingSearchPage(page));
    },
    searchResultsPage: async ({ page }, use) => {
        await use(new BookingResultsPage(page));
    },
    detailPage: async ({ page }, use) => {
        await use(new BookingDetailPage(page));
    },
    checkoutPage: async ({ page }, use) => {
        await use(new BookingCheckoutPage(page));
    },
});

// Re-exportamos "expect" para poder importar todo desde este archivo
export { expect } from '@playwright/test';
