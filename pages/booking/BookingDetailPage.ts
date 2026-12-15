import { Page, Locator } from '@playwright/test';
import { BookingBasePage } from './BookingBasePage';

// Page Object de la ficha detallada de un alojamiento.
// Se crea con la referencia de la NUEVA pestaña que abre Booking al hacer click en un hotel.
export class BookingDetailPage extends BookingBasePage {
    private hotelTitle: Locator;
    private roomQuantitySelect: Locator;
    private reserveButton: Locator;

    constructor(page: Page) {
        super(page);
        // Título del alojamiento: es el encabezado principal (h1) de la ficha
        this.hotelTitle = page.getByRole('heading', { level: 1 }).first();
        // Desplegable de "cantidad de habitaciones" de la tabla de habitaciones
        this.roomQuantitySelect = page.locator('select.hprt-nos-select').first();
        // Botón "Reservar" / "Voy a reservar"
        this.reserveButton = page.locator('.js-reservation-button').first();
    }

    // Abre directamente la ficha de un hotel con fechas y cantidad de adultos.
    // hotelSlug es la parte de la URL con el nombre del hotel, ej: "apart-cierras-chicas"
    async goto(hotelSlug: string, checkIn: string, checkOut: string, adultos: number = 1) {
        await this.navigateTo(`https://www.booking.com/hotel/ar/${hotelSlug}.html?checkin=${checkIn}&checkout=${checkOut}&group_adults=${adultos}&no_rooms=1`);
    }

    // Devuelve el locator del título para poder validarlo con expect en el test
    getHotelTitle(): Locator {
        return this.hotelTitle;
    }

    // Elige 1 habitación, hace click en "Reservar" y espera llegar al checkout (book.html)
    async reserveFirstRoom() {
        await this.roomQuantitySelect.waitFor({ state: 'visible' });
        // index 0 es "0 habitaciones", index 1 es "1 habitación"
        await this.roomQuantitySelect.selectOption({ index: 1 });
        await this.clickElement(this.reserveButton);
        await this.page.waitForURL(/book\.html/);
    }
}
