import { expect, type Page } from "@playwright/test";
import {
  dismissBookingModalIfPresent,
  registerBookingModal,
} from "../booking/bookingModal";

/**
 * Superclase de todos los Page Objects de Booking.
 * Guarda la instancia `page` (protected) y las acciones transversales:
 * navegación y manejo de popups/cookies.
 */
export abstract class BookingBasePage {
  protected readonly page: Page;
  protected readonly acceptCookiesButton;

  constructor(page: Page) {
    this.page = page;
    this.acceptCookiesButton = page.locator("#onetrust-accept-btn-handler");
  }

  async navigate(url: string): Promise<void> {
    // Los handlers se disparan solos cuando el popup aparece en cualquier momento.
    await registerBookingModal(this.page);
    await this.page.addLocatorHandler(this.acceptCookiesButton, async () => {
      await this.acceptCookiesButton.click();
    });

    await this.page.goto(url, { waitUntil: "domcontentloaded" });
    await this.dismissModalsIfPresent();
  }

  async dismissModalsIfPresent(): Promise<void> {
    await dismissBookingModalIfPresent(this.page);

    if (await this.acceptCookiesButton.isVisible()) {
      await this.acceptCookiesButton.click();
      await expect(this.acceptCookiesButton).toBeHidden();
    }
  }

  async waitForLoad(): Promise<void> {
    await this.page.waitForLoadState("domcontentloaded");
  }
}
