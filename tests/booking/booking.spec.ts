import { test, expect } from '@playwright/test';
import { BookingSearchPage } from "../../pages/booking/BookingSearchPage";
import { BookingResultsPage } from "../../pages/booking/BookingResultsPage";
import { BookingDetailPage } from "../../pages/booking/BookingDetailPage";
import { BookingCheckoutPage } from "../../pages/booking/BookingCheckoutPage";

test.describe("Booking Search Tests", () => {

    test('Actividad 1: Busqueda dinamica con manejo de modales en Booking', { tag: ["@smoke", "@booking"] }, async ({ page }) => {

        const bookingSearchPage = new BookingSearchPage(page);

        test.setTimeout(90000);

        await bookingSearchPage.goto();
        await bookingSearchPage.dismissModalIfPresent();
        await bookingSearchPage.searchDestination("Rio Ceballos", "2026-12-15", "2026-12-16", 3);
        await expect(page).toHaveURL(/.*searchresults/);
        await expect(page).toHaveURL(/group_adults=3/);
    })

    test('Actividad 2: Aplicacion de filtros y validacion de resultados', { tag: ["@regression", "@booking"] }, async ({ page }) => {

        const bookingSearchPage = new BookingSearchPage(page);
        const bookingResultsPage = new BookingResultsPage(page);

        // Se amplia el tiempo de espera a 90 segundos por la lentitud de Booking en aplicar los filtros y actualizar la grilla de resultados.
        test.setTimeout(90000);

        // Reutilizamos la búsqueda de la Actividad 1.
        await bookingSearchPage.goto();
        await bookingSearchPage.dismissModalIfPresent();
        await bookingSearchPage.searchDestination("Rio Ceballos", "2026-12-26", "2026-12-29", 1);
        await expect(page).toHaveURL(/.*searchresults/);

        // Aplicamos filtros de "Cancelación gratis" y "Muy bien: 8 o más"
        await bookingResultsPage.applyFreeCancellationFilter();
        await bookingResultsPage.applyReviewScoreFilter();

        // Verificamos que la grilla se actualizó y ambos filtros están en la URL y marcados
        await expect(page).toHaveURL(/nflt=.*fc%3D2/);
        await expect(page).toHaveURL(/nflt=.*review_score%3D80/);
        await expect(bookingResultsPage.isFilterChecked('fc')).toBeChecked();
        await expect(bookingResultsPage.isFilterChecked('review_score')).toBeChecked();

        // Validamos que la cantidad de tarjetas visibles y el total informado en el título sean mayores a cero
        const cantidad = await bookingResultsPage.getResultsCount();
        const total = await bookingResultsPage.getTotalFromHeader();
        console.log(`Tarjetas visibles: ${cantidad} | Total informado: ${total}`);
        expect(cantidad).toBeGreaterThan(0);
        expect(total).toBeGreaterThan(0);
    })

    test('Actividad 3: Manejo de nuevas pestañas al abrir un alojamiento', { tag: ["@regression", "@booking"] }, async ({ page }) => {

        const bookingSearchPage = new BookingSearchPage(page);
        const bookingResultsPage = new BookingResultsPage(page);

        test.setTimeout(90000);

        // Reutilizamos la búsqueda de las actividades anteriores
        await bookingSearchPage.goto();
        await bookingSearchPage.dismissModalIfPresent();
        await bookingSearchPage.searchDestination("Rio Ceballos", "2026-12-26", "2026-12-29", 1);
        await expect(page).toHaveURL(/.*searchresults/);

        // Abrimos el primer hotel: se abre en una nueva pestaña
        const { hotelName, newPage } = await bookingResultsPage.openFirstHotel();
        console.log(`Hotel seleccionado: ${hotelName}`);

        // Creamos el Page Object de detalle con la referencia de la NUEVA pestaña
        const bookingDetailPage = new BookingDetailPage(newPage);

        // Validamos que el título de la ficha corresponda al hotel seleccionado
        await expect(bookingDetailPage.getHotelTitle()).toContainText(hotelName);
    })

    test('Actividad 4: Validaciones negativas en el checkout', { tag: ["@regression", "@booking"] }, async ({ page }) => {

        const bookingDetailPage = new BookingDetailPage(page);
        const bookingCheckoutPage = new BookingCheckoutPage(page);

        test.setTimeout(90000);

        await bookingDetailPage.goto('apart-cierras-chicas', '2026-12-26', '2026-12-29', 1);
        await bookingDetailPage.dismissModalIfPresent();

        // Reservamos la primera habitación para llegar al checkout
        await bookingDetailPage.reserveFirstRoom();

        // Intentamos enviar el formulario con Nombre, Apellido y Email vacíos
        await bookingCheckoutPage.submitEmptyForm();

        // 1) El formulario no avanza: seguimos en el paso 1 del checkout
        await expect(page).toHaveURL(/book\.html.*stage=1/);

        // 2) Validaciones de campos obligatorios e inválidos
        await expect(bookingCheckoutPage.getField('nombre')).toHaveAttribute('required');
        await expect(bookingCheckoutPage.getField('apellido')).toHaveAttribute('required');
        await expect(bookingCheckoutPage.getField('email')).toHaveAttribute('required');
        expect(await bookingCheckoutPage.isFieldValid('nombre')).toBe(false);
        expect(await bookingCheckoutPage.isFieldValid('apellido')).toBe(false);
        expect(await bookingCheckoutPage.isFieldValid('email')).toBe(false);

        // 3) Validaciones de mensajes personalizados debajo de cada campo
        const errorNombre = await bookingCheckoutPage.getErrorMessage('nombre');
        const errorApellido = await bookingCheckoutPage.getErrorMessage('apellido');
        const errorEmail = await bookingCheckoutPage.getErrorMessage('email');

        await expect(errorNombre).toBeVisible();
        await expect(errorNombre).toHaveText(/indicá tu nombre de pila|enter your first name/i);
        await expect(errorApellido).toBeVisible();
        await expect(errorApellido).toHaveText(/ingresá tu apellido|enter your last name/i);
        await expect(errorEmail).toBeVisible();
        await expect(errorEmail).toHaveText(/ingresá tu dirección de e-mail|enter your email address/i);
    })
});
