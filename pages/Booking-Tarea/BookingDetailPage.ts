import { expect, type Locator, type Page } from "@playwright/test";
import { BookingBasePage } from "./BookingBasePage";

/** Page Object asociado a la NUEVA pestaña que abre el hotel. */
export class BookingDetailPage extends BookingBasePage {
  private readonly hotelHeading: Locator;
  private readonly roomSelector: Locator;
  private readonly reserveButton: Locator;

  constructor(page: Page) {
    super(page);
    this.hotelHeading = page.locator("h2").first();
    this.roomSelector = page.locator('select[name^="nr_rooms"]').first();
    this.reserveButton = page.getByRole("button", {
      name: /voy a reservar|i.?ll reserve/i,
    });
  }

  async expectHotelName(expectedName: string): Promise<void> {
    await expect(this.page).toHaveURL(/\/hotel\//);
    await expect(
      this.page.getByRole("heading", { name: expectedName }).first(),
    ).toBeVisible();
  }

  /** Elige la primera habitación disponible y avanza al formulario del huésped. */
  async reserveRoom(): Promise<void> {
    await expect(this.roomSelector).toBeVisible();

    const value = await this.roomSelector
      .locator("option")
      .evaluateAll((options) => {
        const free = (options as HTMLOptionElement[]).find(
          (o) => !o.disabled && Number(o.value) > 0,
        );
        return free?.value;
      });
    if (!value) throw new Error("No se encontró una habitación disponible.");

    await this.roomSelector.selectOption(value);
    await this.reserveButton.click();
    await expect(this.page.locator('input[name="firstname"]')).toBeVisible();
  }
}
