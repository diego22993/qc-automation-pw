import { Page, Locator } from '@playwright/test';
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

    async applyFreeCancellationFilter() {
        await this.applyFilter(this.freeCancellationFilter, this.freeCancellationChip, 'fc=2');
    }

    async applyReviewScoreFilter() {
        await this.applyFilter(this.reviewScoreFilter, this.reviewScoreChip, 'review_score=80');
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

    isFilterChecked(filtro: 'fc' | 'review_score'): Locator {
        const container = filtro === 'fc' ? this.freeCancellationFilter : this.reviewScoreFilter;
        return container.locator('input[type="checkbox"]');
    }

    private async applyFilter(filterItem: Locator, chip: Locator, nfltValue: string) {
        // El input real está oculto con CSS, por eso hacemos click en el label
        await this.clickElement(filterItem.locator('label'));
        await this.waitForResultsUpdate(chip, nfltValue);
    }

    // Booking actualiza la grilla por AJAX: esperamos que la URL tenga el filtro
    // y que aparezca el chip del filtro aplicado (sin waitForTimeout)
    private async waitForResultsUpdate(chip: Locator, nfltValue: string) {
        await this.page.waitForURL(url => (url.searchParams.get('nflt') ?? '').includes(nfltValue));
        await chip.waitFor({ state: 'visible' });
        await this.propertyCards.first().waitFor({ state: 'visible' });
    }
}
