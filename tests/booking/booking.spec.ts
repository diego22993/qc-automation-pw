import { test, expect } from "../../fixtures/bookingFixtures";
import { BookingDetailPage } from "../../pages/booking/BookingDetailPage";

test.describe("Booking Search Tests", () => {

    test('Actividad 1: Busqueda dinamica con manejo de modales en Booking', { tag: ["@smoke", "@booking"] }, async ({ page, searchPage }) => {

        test.setTimeout(90000);

        await searchPage.goto();
        await searchPage.dismissModalIfPresent();
        await searchPage.searchDestination("Rio Ceballos", "2026-12-15", "2026-12-16", 3);
        await expect(page).toHaveURL(/.*searchresults/);
        await expect(page).toHaveURL(/group_adults=3/);
    })

    test('Actividad 2: Aplicacion de filtros y validacion de resultados', { tag: ["@regression", "@booking"] }, async ({ page, searchPage, searchResultsPage }) => {

        test.setTimeout(90000);

        await searchPage.goto();
        await searchPage.dismissModalIfPresent();
        await searchPage.searchDestination("Rio Ceballos", "2026-12-26", "2026-12-29", 1);
        await expect(page).toHaveURL(/.*searchresults/);

        // Aplicamos filtros de "Cancelación gratis" y "Muy bien: 8 o más"
        await searchResultsPage.applyFreeCancellationFilter();
        await searchResultsPage.applyReviewScoreFilter();

        // Verificamos que la grilla se actualizó y ambos filtros están en la URL y marcados
        await expect(page).toHaveURL(/nflt=.*fc%3D2/);
        await expect(page).toHaveURL(/nflt=.*review_score%3D80/);
        await expect(searchResultsPage.isFilterChecked('fc')).toBeChecked();
        await expect(searchResultsPage.isFilterChecked('review_score')).toBeChecked();

        // Validamos que la cantidad de tarjetas visibles y el total informado en el título sean mayores a cero
        const cantidad = await searchResultsPage.getResultsCount();
        const total = await searchResultsPage.getTotalFromHeader();
        console.log(`Tarjetas visibles: ${cantidad} | Total informado: ${total}`);
        expect(cantidad).toBeGreaterThan(0);
        expect(total).toBeGreaterThan(0);
    })

    test('Actividad 3: Manejo de nuevas pestañas al abrir un alojamiento', { tag: ["@regression", "@booking"] }, async ({ page, searchPage, searchResultsPage }) => {

        test.setTimeout(90000);

        await searchPage.goto();
        await searchPage.dismissModalIfPresent();
        await searchPage.searchDestination("Rio Ceballos", "2026-12-26", "2026-12-29", 1);
        await expect(page).toHaveURL(/.*searchresults/);

        // Abrimos el primer hotel: se abre en una nueva pestaña
        const { hotelName, newPage } = await searchResultsPage.openFirstHotel();
        console.log(`Hotel seleccionado: ${hotelName}`);

        // Creamos el Page Object de detalle de la nueva pestaña
        const bookingDetailPage = new BookingDetailPage(newPage);

        // Validamos que el título de la ficha corresponda al hotel seleccionado
        await expect(bookingDetailPage.getHotelTitle()).toContainText(hotelName);
    })

    test('Actividad 4: Validaciones negativas en el checkout', { tag: ["@regression", "@booking"] }, async ({ page, detailPage, checkoutPage }) => {

        test.setTimeout(90000);

        await detailPage.goto('apart-cierras-chicas', '2026-12-26', '2026-12-29', 1);
        await detailPage.dismissModalIfPresent();

        // Reservamos la primera habitación para llegar al checkout
        await detailPage.reserveFirstRoom();

        // Intentamos enviar el formulario con Nombre, Apellido y Email vacíos
        await checkoutPage.submitEmptyForm();

        // El formulario no avanza: seguimos en el paso 1 del checkout
        await expect(page).toHaveURL(/book\.html.*stage=1/);

        // Validaciones de campos obligatorios e inválidos
        await expect(checkoutPage.getField('nombre')).toHaveAttribute('required');
        await expect(checkoutPage.getField('apellido')).toHaveAttribute('required');
        await expect(checkoutPage.getField('email')).toHaveAttribute('required');
        expect(await checkoutPage.isFieldValid('nombre')).toBe(false);
        expect(await checkoutPage.isFieldValid('apellido')).toBe(false);
        expect(await checkoutPage.isFieldValid('email')).toBe(false);

        // Validaciones de mensajes personalizados debajo de cada campo
        const errorNombre = await checkoutPage.getErrorMessage('nombre');
        const errorApellido = await checkoutPage.getErrorMessage('apellido');
        const errorEmail = await checkoutPage.getErrorMessage('email');

        await expect(errorNombre).toBeVisible();
        await expect(errorNombre).toHaveText(/indicá tu nombre de pila|enter your first name/i);
        await expect(errorApellido).toBeVisible();
        await expect(errorApellido).toHaveText(/ingresá tu apellido|enter your last name/i);
        await expect(errorEmail).toBeVisible();
        await expect(errorEmail).toHaveText(/ingresá tu dirección de e-mail|enter your email address/i);
    })
});