import { expect, test, type Locator, type Page } from "@playwright/test";
import { BookingBasePage } from "./BookingBasePage";

export class BookingSearchPage extends BookingBasePage {
  private readonly destinationInput: Locator;
  private readonly searchButton: Locator;
  private readonly datePickerOpenButton: Locator;
  private readonly occupancyButton: Locator;
  private readonly adultsInput: Locator;

  constructor(page: Page) {
    super(page);

    this.destinationInput = page.locator('input[name="ss"]');
    this.searchButton = page.getByRole("button", {
      name: /^(Buscar|Search)$/i,
    });
    this.datePickerOpenButton = page.getByTestId("searchbox-dates-container");
    this.occupancyButton = page.getByTestId("occupancy-config");
    this.adultsInput = page.locator("#group_adults");
  }

  async goto(): Promise<void> {
    await test.step("Abrir la home de Booking.com", async () => {
      await this.navigate("https://www.booking.com/?lang=es");
      // Booking puede pasar por un challenge anti-bot (?chal_t=) que redirige
      // a la home tras unos segundos: se da más margen a la primera carga.
      await expect(this.destinationInput).toBeVisible({ timeout: 30_000 });
    });
  }

  async searchDestination(
    destination: string,
    checkInDate: string,
    checkOutDate: string,
    adults = 2,
  ): Promise<void> {
    if (checkOutDate <= checkInDate) {
      throw new Error("La salida debe ser posterior al ingreso.");
    }

    if (!Number.isInteger(adults) || adults < 1 || adults > 30) {
      throw new Error("La cantidad de adultos debe estar entre 1 y 30.");
    }

    await test.step(`Ingresar destino "${destination}"`, async () => {
      const destinationSuggestion = this.page
        .getByRole("option", { name: destination, exact: false })
        .first();

      // El modal de login puede aparecer al escribir y, al cerrarlo, Booking
      // borra el texto del campo. Se reintenta hasta ver la sugerencia.
      await expect(async () => {
        await this.dismissModalsIfPresent();
        await this.destinationInput.click();
        await this.destinationInput.fill(destination);
        await expect(this.destinationInput).toHaveValue(destination);
        await expect(destinationSuggestion).toBeVisible({ timeout: 5_000 });
      }).toPass({ timeout: 30_000 });

      // Probado: buscar por texto libre (sin elegir la sugerencia) también
      // termina en la landing /city/, así que se elige la sugerencia.
      await destinationSuggestion.click();
    });

    await test.step(`Seleccionar fechas ${checkInDate} → ${checkOutDate}`, async () => {
      if (
        (await this.datePickerOpenButton.getAttribute("aria-expanded")) !==
        "true"
      ) {
        await this.datePickerOpenButton.click();
      }

      await this.selectDate(checkInDate);
      await this.selectDate(checkOutDate);
    });

    await test.step(`Seleccionar ${adults} adulto(s)`, async () => {
      await this.setAdults(adults);
    });

    await test.step("Ejecutar la búsqueda", async () => {
      await this.searchButton.click();
      await this.goToResultsIfCityLanding(
        destination,
        checkInDate,
        checkOutDate,
        adults,
      );
    });
  }

  async expectResultsPage(): Promise<void> {
    await test.step("Verificar la pantalla de resultados", async () => {
      await expect(this.page).toHaveURL(/\/searchresults/);

      const firstCard = this.page.getByTestId("property-card").first();

      // La grilla se carga por AJAX y a veces tarda (sitio lento, tests en
      // paralelo, modal de login encima). Si no aparece, se recarga una vez.
      try {
        await this.dismissModalsIfPresent();
        await expect(firstCard).toBeVisible({ timeout: 20_000 });
      } catch {
        test.info().annotations.push({
          type: "limitación",
          description:
            "La grilla de /searchresults no cargó en 20 s; se recargó la página.",
        });

        await this.page.reload({ waitUntil: "domcontentloaded" });
        await this.dismissModalsIfPresent();
        await expect(firstCard).toBeVisible({ timeout: 20_000 });
      }
    });
  }

  // LIMITACIÓN DE BOOKING: la búsqueda de una ciudad (eligiendo la sugerencia
  // o por texto libre) redirige a la landing /city/..., incluso entrando
  // directo a /searchresults con dest_type=city. En cambio, /searchresults?ss=<texto libre> con
  // fechas y personas sí muestra la grilla. Si se cae en la landing, se navega
  // a esa URL con los mismos datos que se cargaron en el formulario.
  private async goToResultsIfCityLanding(
    destination: string,
    checkInDate: string,
    checkOutDate: string,
    adults: number,
  ): Promise<void> {
    await expect(this.page).toHaveURL(/\/(city|searchresults)/, {
      timeout: 15_000,
    });

    if (this.page.url().includes("/city/")) {
      test.info().annotations.push({
        type: "limitación",
        description:
          "Booking redirigió a /city/; se abrió /searchresults por URL.",
      });

      await test.step("Booking redirigió a /city/: abrir /searchresults", async () => {
        // La landing conserva lo cargado en el formulario.
        await expect(this.destinationInput).toHaveValue(
          new RegExp(destination, "i"),
        );

        const resultsUrl = new URL("https://www.booking.com/searchresults.es.html");
        resultsUrl.search = new URLSearchParams({
          ss: destination,
          checkin: checkInDate,
          checkout: checkOutDate,
          group_adults: String(adults),
          group_children: "0",
          no_rooms: "1",
        }).toString();

        await this.page.goto(resultsUrl.toString(), {
          waitUntil: "domcontentloaded",
        });
        await this.dismissModalsIfPresent();
      });
    }

    await expect(this.page).toHaveURL(/\/searchresults/, { timeout: 15_000 });
  }

  private async selectDate(dateIso: string): Promise<void> {
    const dateCell = this.page
      .locator(`[data-date="${dateIso}"]:visible`)
      .first();

    const firstVisibleDate = this.page.locator("[data-date]:visible").first();

    const nextMonthButton = this.page
      .getByRole("button", {
        // Booking muestra "Mes siquiente" (typo del sitio), por eso "sig/siq".
        name: /mes si[gq]uiente|next month/i,
      })
      .first();

    await expect(firstVisibleDate).toBeVisible();

    for (let month = 0; month < 18; month++) {
      if (await dateCell.isVisible()) {
        await dateCell.click();
        return;
      }

      if (month === 17) break;

      const previousDate = await firstVisibleDate.getAttribute("data-date");

      await expect(nextMonthButton).toBeVisible();
      await nextMonthButton.click();

      await expect(firstVisibleDate).not.toHaveAttribute(
        "data-date",
        previousDate!,
      );
    }

    throw new Error(`No se encontró la fecha ${dateIso} en el calendario.`);
  }

  private async setAdults(adults: number): Promise<void> {
    await expect(this.occupancyButton).toBeVisible();
    await this.occupancyButton.click();
    await expect(this.adultsInput).toBeAttached();

    const increaseAdultsButton = this.page.getByRole("button", {
      name: /increase.*adult|aumentar.*adult|más adultos/i,
    });

    const decreaseAdultsButton = this.page.getByRole("button", {
      name: /decrease.*adult|disminuir.*adult|menos adultos/i,
    });

    for (let attempt = 0; attempt < 30; attempt++) {
      const currentAdults = Number(await this.adultsInput.inputValue());

      if (currentAdults === adults) break;

      const button =
        currentAdults < adults ? increaseAdultsButton : decreaseAdultsButton;

      await expect(button).toBeVisible();
      await button.click();
      await expect(this.adultsInput).not.toHaveValue(String(currentAdults));
    }

    await expect(this.adultsInput).toHaveValue(String(adults));

    const doneButton = this.page.getByRole("button", {
      name: /^(listo|hecho|done)$/i,
    });

    if (await doneButton.isVisible()) {
      await doneButton.click();
    }
  }
}
