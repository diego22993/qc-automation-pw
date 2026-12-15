import { Page, Locator, expect } from '@playwright/test';
import { BookingBasePage } from './BookingBasePage';

export class BookingResultsPage extends BookingBasePage {
    private freeCancellationFilter: Locator;
    private reviewScoreFilter: Locator;
    private freeCancellationChip: Locator;
    private reviewScoreChip: Locator;
    private propertyCards: Locator;
    private resultsHeader: Locator;

    constructor(page: Page) {
        super(page);
        this.freeCancellationFilter = page.locator('[data-filters-item="fc:fc=2"]');
        this.reviewScoreFilter = page.locator('[data-filters-item="review_score:review_score=80"]');
        // Chips que aparecen arriba de la grilla cuando el filtro ya se aplicó
        this.freeCancellationChip = page.locator('[data-testid="filter:fc=2"]');
        this.reviewScoreChip = page.locator('[data-testid="filter:review_score=80"]');
        this.propertyCards = page.locator('[data-testid="property-card"]');
        this.resultsHeader = page.locator('h1[aria-live]');
    }

    // Aplica el filtro de "Cancelación gratis" y espera que la grilla se actualice
    async applyFreeCancellationFilter() {
        await this.applyFilter(this.freeCancellationFilter, this.freeCancellationChip, 'fc%3D2');
    }

    // Aplica el filtro de "Muy bien: 8 o más" y espera que la grilla se actualice
    async applyReviewScoreFilter() {
        await this.applyFilter(this.reviewScoreFilter, this.reviewScoreChip, 'review_score%3D80');
    }

    // Cantidad de tarjetas cargadas en la grilla (Booking muestra 25 por vez)
    async getResultsCount(): Promise<number> {
        await this.propertyCards.first().waitFor({ state: 'visible' });
        return await this.propertyCards.count();
    }

    // Total informado en el título, ej: "Buenos Aires: 1.609 alojamientos encontrados" o "1,610 properties found"
    async getTotalFromHeader(): Promise<number> {
        const text = await this.resultsHeader.innerText();
        const match = text.match(/([\d.,]+)\s+(?:alojamientos|properties)/);
        return match ? Number(match[1].replace(/[.,]/g, '')) : 0;
    }

    // Abre el primer alojamiento de la grilla. Booking lo abre en una nueva pestaña.
    // Devuelve el nombre del hotel elegido y la referencia a la nueva pestaña.
    async openFirstHotel(): Promise<{ hotelName: string; newPage: Page }> {
        const firstCard = this.propertyCards.first();
        const hotelName = await firstCard.locator('[data-testid="title"]').innerText();

        // Primero empezamos a "escuchar" la nueva pestaña, después hacemos el click
        const newPagePromise = this.page.context().waitForEvent('page');
        await this.clickElement(firstCard.locator('[data-testid="title-link"]'));
        const newPage = await newPagePromise;
        await newPage.waitForLoadState('domcontentloaded');

        return { hotelName, newPage };
    }

    isFilterChecked(filtro: 'fc' | 'review_score'): Locator {
        const container = filtro === 'fc' ? this.freeCancellationFilter : this.reviewScoreFilter;
        return container.locator('input[type="checkbox"]');
    }

    private async applyFilter(filterItem: Locator, chip: Locator, nfltValue: string) {
        const urlConFiltro = new RegExp(`nflt=.*${nfltValue}`);
        // Si la página todavía no terminó de activarse, el click se pierde y Booking no aplica el filtro.
        // toPass reintenta el bloque hasta que la URL tenga el filtro (máximo 30s).
        await expect(async () => {
            if (!urlConFiltro.test(this.page.url())) {
                // El input real está oculto con CSS, por eso hacemos click en el label
                await this.clickElement(filterItem.locator('label'));
            }
            await expect(this.page).toHaveURL(urlConFiltro, { timeout: 5_000 });
        }).toPass({ timeout: 30_000 });
        await this.waitForResultsUpdate(chip);
    }

    // Esperamos que aparezca el chip del filtro aplicado y las tarjetas (sin waitForTimeout).
    private async waitForResultsUpdate(chip: Locator) {
        await chip.waitFor({ state: 'visible' });
        await this.propertyCards.first().waitFor({ state: 'visible' });
    }
}
