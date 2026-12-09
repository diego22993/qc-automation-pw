import { expect, type Locator, type Page } from "@playwright/test";
import { registerBookingModal } from "../booking/bookingModal";
import { BookingBasePage } from "./BookingBasePage";

export type OpenedHotel = { page: Page; hotelName: string };

export class BookingResultsPage extends BookingBasePage {
  private readonly propertyCards: Locator;

  constructor(page: Page) {
    super(page);
    this.propertyCards = page.getByTestId("property-card");
  }

  /**
   * Booking responde a veces con un 301 de /searchresults a la landing /city/
   * (sin grilla ni filtros). Se falla con un mensaje claro en vez de un timeout.
   */
  private async expectResultsGrid(): Promise<void> {
    await expect(
      this.page,
      "Booking redirigió a la landing /city/ (sin grilla de resultados): limitación del entorno",
    ).toHaveURL(/\/searchresults/, { timeout: 3_000 });
  }

  async applyFreeCancellationFilter(): Promise<void> {
    await this.applyFilter(/cancelación gratuita|free cancellation/i, "fc=2");
  }

  async applyRatingFilter(): Promise<void> {
    await this.applyFilter(/8\+|muy bien|very good/i, "review_score=80");
  }

  /** Cuenta las tarjetas de la grilla ya actualizada tras el AJAX. */
  async getResultsCount(): Promise<number> {
    await this.expectResultsGrid();
    await expect(this.propertyCards.first()).toBeVisible();
    return this.propertyCards.count();
  }

  /**
   * Abre el primer alojamiento. Booking lo abre en una pestaña nueva:
   * se escucha el evento ANTES de hacer clic.
   */
  async openFirstHotel(): Promise<OpenedHotel> {
    await this.expectResultsGrid();
    const firstCard = this.propertyCards.first();
    await expect(firstCard).toBeVisible();

    const titleLink = firstCard.getByTestId("title-link");
    const hotelName = (await firstCard.getByTestId("title").innerText()).trim();

    const [hotelPage] = await Promise.all([
      this.page.context().waitForEvent("page"),
      titleLink.click(),
    ]);

    await registerBookingModal(hotelPage);
    await hotelPage.waitForLoadState("domcontentloaded");
    return { page: hotelPage, hotelName };
  }

  private async applyFilter(name: RegExp, nfltValue: string): Promise<void> {
    await this.expectResultsGrid();
    const checkbox = this.page.getByRole("checkbox", { name }).first();
    if (!(await checkbox.isChecked())) {
      await checkbox.click();
    }
    await expect(checkbox).toBeChecked();

    // La grilla se refresca por AJAX: la URL refleja el filtro aplicado.
    await expect(this.page).toHaveURL((url) =>
      (url.searchParams.get("nflt") ?? "").split(";").includes(nfltValue),
    );
    await expect(this.propertyCards.first()).toBeVisible();
  }
}
