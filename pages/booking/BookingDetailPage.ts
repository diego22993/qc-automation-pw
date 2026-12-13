import { expect, test } from "@playwright/test";
import { BookingBasePage } from "./BookingBasePage";

export class BookingDetailPage extends BookingBasePage {
  async expectHotelName(expectedName: string): Promise<void> {
    await test.step(`Verificar que la ficha corresponde a "${expectedName}"`, async () => {
      await expect(this.page).toHaveURL(/\/hotel\//);

      // El título de la ficha puede tener texto extra (p. ej. tipo de
      // alojamiento), por eso se valida que contenga el nombre.
      const hotelHeading = this.page
        .getByRole("heading", { name: expectedName, exact: false })
        .first();

      await expect(hotelHeading).toBeVisible({ timeout: 15_000 });
      await expect(hotelHeading).toContainText(expectedName);
    });
  }

  /** Elige la primera habitación disponible y avanza al formulario de datos. */
  async reserveRoom(): Promise<void> {
    await test.step("Seleccionar 1 habitación disponible", async () => {
      const roomSelector = this.page.locator('select[name^="nr_rooms"]').first();

      await roomSelector.scrollIntoViewIfNeeded();
      await expect(roomSelector).toBeVisible({ timeout: 15_000 });

      const availableRoomValue = await roomSelector
        .locator("option")
        .evaluateAll((options) => {
          const availableOption = options.find((option) => {
            const roomOption = option as HTMLOptionElement;
            return !roomOption.disabled && Number(roomOption.value) > 0;
          }) as HTMLOptionElement | undefined;

          return availableOption?.value;
        });

      if (!availableRoomValue) {
        throw new Error("No se encontró una habitación disponible.");
      }

      await roomSelector.selectOption(availableRoomValue);
    });

    await test.step("Hacer clic en 'Reservar' e ir al formulario", async () => {
      // Botón submit de la tabla de habitaciones: el texto varía según la
      // versión del sitio ("Reservar", "Voy a reservar", "I'll reserve").
      const reserveButton = this.page
        .locator("button.js-reservation-button")
        .or(
          this.page.getByRole("button", {
            name: /^(reservar|voy a reservar|i.?ll reserve)$/i,
          }),
        )
        .first();

      await expect(reserveButton).toBeVisible();
      await reserveButton.click();

      await expect(this.page).toHaveURL(/\/book\.html/, { timeout: 30_000 });
      // Si se interactúa antes del evento "load", los scripts de validación
      // del checkout pueden no estar listos y el botón queda en "Cargando".
      await this.page.waitForLoadState("load");
    });
  }
}
