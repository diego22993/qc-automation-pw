import { expect, type Locator, type Page } from "@playwright/test";
import { BookingBasePage } from "./BookingBasePage";

export class BookingCheckoutPage extends BookingBasePage {
  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly emailInput: Locator;
  private readonly submitButton: Locator;
  private readonly errorMessages: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.locator('input[name="firstname"]');
    this.lastNameInput = page.locator('input[name="lastname"]');
    this.emailInput = page.locator('input[name="email"]');
    this.submitButton = page.getByRole("button", {
      name: /siguiente|continuar|next/i,
    });
    this.errorMessages = page.locator('[role="alert"], [id$="-error"]');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.firstNameInput).toBeVisible();
    await expect(this.lastNameInput).toBeVisible();
    await expect(this.emailInput).toBeVisible();
  }

  async submitEmptyForm(): Promise<void> {
    await this.expectLoaded();
    await this.firstNameInput.fill("");
    await this.lastNameInput.fill("");
    await this.emailInput.fill("");
    await this.submitButton.click();
  }

  /** El formulario no avanza: seguimos en checkout y hay errores visibles. */
  async expectRequiredErrors(): Promise<void> {
    await this.expectLoaded();

    for (const field of [this.firstNameInput, this.lastNameInput, this.emailInput]) {
      await expect(field).toHaveValue("");
      // Validación nativa HTML5 (required) o aria-invalid de JavaScript.
      const invalid = await field.evaluate((el) => {
        const input = el as HTMLInputElement;
        return !input.validity.valid || input.getAttribute("aria-invalid") === "true";
      });
      expect(invalid).toBe(true);
    }

    // Mensajes personalizados de JS, si el sitio los renderiza.
    if ((await this.errorMessages.count()) > 0) {
      await expect(this.errorMessages.first()).toBeVisible();
    }
  }
}
