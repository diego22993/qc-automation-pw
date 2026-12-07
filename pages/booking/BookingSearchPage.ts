import { Page, Locator } from '@playwright/test';
import { BookingBasePage } from './BookingBasePage';

export class BookingSearchPage extends BookingBasePage {
    private destinationInput: Locator;
    private searchButton: Locator;
    private datePickerOpenBtn: Locator;
    private guestsOccupancyBtn: Locator;
    private autocompleteResults: Locator;
    private datePickerCalendar: Locator;
    private nextMonthBtn: Locator;
    private adultsInput: Locator;
    private adultsDecreaseBtn: Locator;
    private adultsIncreaseBtn: Locator;

    constructor(page: Page) {
        super(page);
        this.destinationInput = page.locator('input[name="ss"]');
        this.autocompleteResults = page.locator('[data-testid="autocomplete-result"]');
        this.datePickerCalendar = page.locator('[data-testid="searchbox-datepicker-calendar"]');
        this.searchButton = page.locator('[data-testid="searchbox-layout-wide"] button[type="submit"]');
        this.datePickerOpenBtn = page.locator('[data-testid="searchbox-dates-container"]');
        this.guestsOccupancyBtn = page.locator('[data-testid="occupancy-config"]');
        this.nextMonthBtn = this.datePickerCalendar.getByRole('button', { name: /mes si|next month/i });
        this.adultsInput = page.locator('input#group_adults');
        // Los botones - y + comparten contenedor con el input de adultos
        const adultsRow = page.locator('div').filter({ has: this.adultsInput }).last();
        this.adultsDecreaseBtn = adultsRow.locator('button').first();
        this.adultsIncreaseBtn = adultsRow.locator('button').last();
    }

    async goto() {
        await this.navigateTo('https://www.booking.com');
    }

    // Flujo completo: destino, rango de fechas, cantidad de personas y buscar
    async searchDestination(destino: string, fechaInicio: string, fechaFin: string, adultos: number = 2) {
        await this.selectDestination(destino);
        await this.searchDate(fechaInicio, fechaFin);
        await this.selectAdults(adultos);
        await this.clickSearch();
    }

    async selectDestination(destino: string) {
        await this.typeText(this.destinationInput, destino);
        // Esperamos una sugerencia que contenga el destino.
        const destinationResult = this.autocompleteResults.filter({ hasText: destino }).first();
        await this.clickElement(destinationResult);
    }

    async searchDate(checkInDate: string, checkOutDate: string) {
        // Al elegir destino el calendario suele abrirse solo; si no, lo abrimos
        if (!(await this.datePickerCalendar.isVisible())) {
            await this.clickElement(this.datePickerOpenBtn);
        }
        await this.selectDate(checkInDate);
        await this.selectDate(checkOutDate);
    }

    async selectAdults(adultos: number) {
        // Abrimos el modal de ocupación de huéspedes
        await this.clickElement(this.guestsOccupancyBtn);

        // Espera a que exista el input de adultos
        await this.adultsInput.waitFor({ state: 'attached' });

        // Lee cuantos adultos hay actualmente
        // inputValue devuelve un string, lo convertirmos a Number
        let actual = Number(await this.adultsInput.inputValue());

        // Ajustamos la cantidad de adultos
        while (actual < adultos) {
            await this.adultsIncreaseBtn.click();
            actual++;
        }
        while (actual > adultos) {
            await this.adultsDecreaseBtn.click();
            actual--;
        }
    }

    async clickSearch() {
        await this.clickElement(this.searchButton);
    }

    private async selectDate(dateIso: string) {
        // Dìa del calendario con formato YYYY-MM-DD
        const dateLocator = this.page.locator(`span[data-date="${dateIso}"]`);
        await this.clickElement(dateLocator);
    }
}
