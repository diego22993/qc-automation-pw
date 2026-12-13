import { expect, test, type Locator, type Page } from "@playwright/test";
import { BookingBasePage } from "./BookingBasePage";

type RequiredField = {
  label: string;
  input: Locator;
  // Mensaje propio de Booking (JavaScript), enlazado con aria-describedby.
  errorMessage: RegExp;
};

export class BookingCheckoutPage extends BookingBasePage {
  // Hay inputs ocultos con el mismo name: se toma solo el visible.
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly submitBtn: Locator;
  readonly formErrorBanner: Locator;

  constructor(page: Page) {
    super(page);

    this.firstNameInput = page
      .locator('input[name="firstname"]')
      .filter({ visible: true });
    this.lastNameInput = page
      .locator('input[name="lastname"]')
      .filter({ visible: true });
    this.emailInput = page
      .locator('input[name="email"]')
      .filter({ visible: true });
    this.submitBtn = page.getByRole("button", {
      name: /siguiente: [úu]ltimos datos|next: final details/i,
    });
    this.formErrorBanner = page.getByText(
      /rellena todos los campos obligatorios|fill in all required fields/i,
    );
  }

  private get requiredFields(): RequiredField[] {
    return [
      {
        label: "Nombre",
        input: this.firstNameInput,
        errorMessage: /indica tu nombre|enter your first name/i,
      },
      {
        label: "Apellido",
        input: this.lastNameInput,
        errorMessage: /introduce el apellido|enter your last name/i,
      },
      {
        label: "Email",
        input: this.emailInput,
        errorMessage: /indica tu direcci[oó]n de email|enter your email/i,
      },
    ];
  }

  async expectLoaded(): Promise<void> {
    await test.step("Verificar formulario de datos del huésped", async () => {
      await expect(this.page).toHaveURL(/\/book\.html/);
      await this.page.waitForLoadState("load");
      await expect(this.firstNameInput).toBeVisible({ timeout: 15_000 });
      await expect(this.lastNameInput).toBeVisible();
      await expect(this.emailInput).toBeVisible();
      // Mientras carga, el botón se muestra como "Cargando" (deshabilitado).
      await expect(this.submitBtn).toBeEnabled({ timeout: 30_000 });
    });
  }

  async submitEmptyForm(): Promise<void> {
    await this.expectLoaded();

    await test.step("Dejar vacíos Nombre, Apellido y Email", async () => {
      for (const field of this.requiredFields) {
        await field.input.fill("");
        await expect(field.input).toHaveValue("");
      }
    });

    await test.step("Enviar el formulario vacío", async () => {
      await this.submitBtn.click();
    });
  }

  async expectFormNotSubmitted(): Promise<void> {
    await test.step("Verificar que el formulario no avanzó", async () => {
      // Tras el clic el botón pasa a "Cargando" (deshabilitado) mientras
      // Booking valida; luego aparece el aviso y el botón vuelve a su texto.
      await expect(
        this.formErrorBanner,
        "Booking no mostró las validaciones (¿botón trabado en 'Cargando'?)",
      ).toBeVisible({ timeout: 20_000 });
      await expect(this.submitBtn).toBeVisible({ timeout: 20_000 });
      await expect(this.page).toHaveURL(/\/book\.html/);
      await expect(this.firstNameInput).toBeVisible();
    });
  }

  async expectRequiredErrors(): Promise<void> {
    await test.step("Verificar aviso general de campos obligatorios", async () => {
      await expect(this.formErrorBanner).toBeVisible();
    });

    for (const field of this.requiredFields) {
      await test.step(`Verificar validaciones de "${field.label}"`, async () => {
        // 1) Validación nativa HTML5 (required).
        await expect(field.input).toHaveAttribute("required", "");
        const nativeValidation = await field.input.evaluate((element) => {
          const input = element as HTMLInputElement;
          return {
            valid: input.validity.valid,
            valueMissing: input.validity.valueMissing,
            message: input.validationMessage,
          };
        });

        expect(nativeValidation.valid).toBe(false);
        expect(nativeValidation.valueMissing).toBe(true);
        expect(nativeValidation.message).not.toBe("");

        // 2) Mensaje propio de Booking, enlazado con aria-describedby.
        const describedBy = await field.input.getAttribute("aria-describedby");
        expect(describedBy, `${field.label} sin aria-describedby`).toBeTruthy();

        const errorMessage = this.page.locator(`[id="${describedBy}"]`);
        await expect(errorMessage).toBeVisible();
        await expect(errorMessage).toHaveText(field.errorMessage);
      });
    }
  }
}
