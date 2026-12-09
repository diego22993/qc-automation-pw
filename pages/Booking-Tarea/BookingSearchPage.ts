import { expect, type Locator, type Page } from "@playwright/test";
import { BookingBasePage } from "./BookingBasePage";

export class BookingSearchPage extends BookingBasePage {
  private readonly destinationInput: Locator;
  private readonly dateContainer: Locator;
  private readonly nextMonthButton: Locator;
  private readonly occupancyButton: Locator;
  private readonly adultsInput: Locator;
  private readonly searchButton: Locator;

  constructor(page: Page) {
    super(page);
    this.destinationInput = page.locator('input[name="ss"]');
    this.dateContainer = page.getByTestId("searchbox-dates-container");
    this.nextMonthButton = page
      .getByRole("button", { name: /mes siguiente|next month/i })
      .first();
    this.occupancyButton = page.getByTestId("occupancy-config");
    this.adultsInput = page.locator("#group_adults");
    this.searchButton = page.getByRole("button", { name: /^(Buscar|Search)$/i });
  }

  async goto(): Promise<void> {
    await this.navigate("https://www.booking.com/?lang=es");
  }

  /** Busca alojamiento por destino, rango de fechas (YYYY-MM-DD) y adultos. */
  async searchDestination(
    destination: string,
    checkIn: string,
    checkOut: string,
    adults = 2,
  ): Promise<void> {
    if (checkOut <= checkIn) {
      throw new Error("La salida debe ser posterior al ingreso.");
    }

    const suggestion = this.page
      .getByRole("option", { name: destination, exact: false })
      .first();

    // Al cargar, la página puede ignorar el primer tecleo (hidratación): se reintenta.
    // pressSequentially dispara los eventos de teclado que activan el autocompletado.
    await expect(async () => {
      await this.destinationInput.click();
      await this.destinationInput.fill("");
      await this.destinationInput.pressSequentially(destination, { delay: 80 });
      await expect(suggestion).toBeVisible({ timeout: 4_000 });
    }).toPass({ timeout: 30_000 });
    await suggestion.click();

    if ((await this.dateContainer.getAttribute("aria-expanded")) !== "true") {
      await this.dateContainer.click();
    }
    await this.selectDate(checkIn);
    await this.selectDate(checkOut);

    await this.setAdults(adults);
    await this.searchButton.click();

    // Booking puede responder con /searchresults o con la landing /city/
    // (según anti-bot / A-B testing): ambas son "pantalla de resultados".
    await expect(this.page).toHaveURL(/\/(searchresults|city)/);
  }

  private async selectDate(dateIso: string): Promise<void> {
    const dateCell = this.page
      .locator(`[data-date="${dateIso}"]:visible`)
      .first();
    const firstVisible = this.page.locator("[data-date]:visible").first();
    await expect(firstVisible).toBeVisible();

    for (let month = 0; month < 18; month++) {
      if (await dateCell.isVisible()) {
        await dateCell.click();
        return;
      }
      const previous = await firstVisible.getAttribute("data-date");
      await this.nextMonthButton.click();
      await expect(firstVisible).not.toHaveAttribute("data-date", previous!);
    }
    throw new Error(`No se encontró la fecha ${dateIso} en el calendario.`);
  }

  private async setAdults(adults: number): Promise<void> {
    await this.occupancyButton.click();
    await expect(this.adultsInput).toBeVisible();

    const increase = this.page.getByRole("button", {
      name: /increase.*adult|aumentar.*adult/i,
    });
    const decrease = this.page.getByRole("button", {
      name: /decrease.*adult|disminuir.*adult/i,
    });

    for (let attempt = 0; attempt < 30; attempt++) {
      const current = Number(await this.adultsInput.inputValue());
      if (current === adults) break;
      await (current < adults ? increase : decrease).click();
      await expect(this.adultsInput).not.toHaveValue(String(current));
    }
    await expect(this.adultsInput).toHaveValue(String(adults));

    const done = this.page.getByRole("button", { name: /^(listo|hecho|done)$/i });
    if (await done.isVisible()) await done.click();
  }
}
