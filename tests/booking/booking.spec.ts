import { test, expect } from '@playwright/test';
import { BookingSearchPage } from "../../pages/booking/BookingSearchPage";
import { BookingResultsPage } from "../../pages/booking/BookingResultsPage";

test.describe("Booking Search Tests", () => {

    test('Actividad 1: Busqueda dinamica con manejo de modales en Booking', { tag: ["@smoke", "@booking"] }, async ({ page }) => {

        const bookingSearchPage = new BookingSearchPage(page);
        await bookingSearchPage.goto();
        await bookingSearchPage.dismissModalIfPresent();
        await bookingSearchPage.searchDestination("costa sacate", "2026-12-15", "2026-12-16", 3);
        await expect(page).toHaveURL(/.*searchresults/);
        await expect(page).toHaveURL(/group_adults=3/);
    })

    test('Actividad 2: Aplicacion de filtros y validacion de resultados', { tag: ["@regression", "@booking"] }, async ({ page }) => {

        const bookingSearchPage = new BookingSearchPage(page);
        const bookingResultsPage = new BookingResultsPage(page);

        // Reutilizamos la búsqueda de la Actividad 1.
        await bookingSearchPage.goto();
        await bookingSearchPage.dismissModalIfPresent();
        await bookingSearchPage.searchDestination("Buenos Aires", "2026-12-26", "2026-12-29", 1);
        await expect(page).toHaveURL(/.*searchresults/);

        // Aplicamos filtros de "Cancelación gratuita" y "Puntuación de reseñas >= 8"
        await bookingResultsPage.applyFreeCancellationFilter();
        await bookingResultsPage.applyReviewScoreFilter();

        // La grilla se actualizó: ambos filtros están en la URL y marcados
        await expect(page).toHaveURL(/nflt=.*fc%3D2/);
        await expect(page).toHaveURL(/nflt=.*review_score%3D80/);
        await expect(bookingResultsPage.isFilterChecked('fc')).toBeChecked();
        await expect(bookingResultsPage.isFilterChecked('review_score')).toBeChecked();

        const cantidad = await bookingResultsPage.getResultsCount();
        console.log(`Tarjetas visibles: ${cantidad} | Total informado: ${await bookingResultsPage.getTotalFromHeader()}`);
        expect(cantidad).toBeGreaterThan(0);
        expect(await bookingResultsPage.getTotalFromHeader()).toBeGreaterThan(0);
    })
});
