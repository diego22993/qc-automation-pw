import { expect, test, type Page } from "@playwright/test";
import {
  dismissBookingModalIfPresent,
  registerBookingModal,
} from "./bookingModal";
import { BookingBasePage } from "./BookingBasePage";

type OpenHotelResult = {
  page: Page;
  hotelName: string;
};

export class BookingResultsPage extends BookingBasePage {
  private readonly propertyCards = this.page.getByTestId("property-card");

  // Ej.: "Mar del Plata: 1.425 alojamientos encontrados". Booking lo actualiza
  // por AJAX (POST /dml/graphql) cada vez que cambia un filtro.
  private readonly resultsHeading = this.page.getByRole("heading", {
    level: 1,
    name: /alojamientos encontrados|properties found/i,
  });

  async applyFreeCancellationFilter(): Promise<void> {
    await test.step("Aplicar filtro 'Cancelación gratis'", async () => {
      // El sitio lo muestra como "Cancelación gratis: N alojamientos".
      await this.applyFilter(
        /cancelaci[oó]n grat(is|uita)|free cancellation/i,
        "fc=2",
      );
    });
  }

  async applyRatingFilter(): Promise<void> {
    await test.step("Aplicar filtro 'Muy bien: 8 o más'", async () => {
      await this.applyFilter(/muy bien: 8 o m[aá]s|very good: 8\+/i, "review_score=80");
    });
  }

  /** Cantidad de tarjetas de alojamiento cargadas en la grilla (locator.count()). */
  async getResultsCount(): Promise<number> {
    return test.step("Contar alojamientos en la grilla", async () => {
      await expect(this.propertyCards.first()).toBeVisible();
      return this.propertyCards.count();
    });
  }

  /** Total informado por Booking en el título ("N alojamientos encontrados"). */
  async getTotalResults(): Promise<number> {
    return test.step("Leer total de alojamientos encontrados", async () => {
      await expect(this.resultsHeading).toBeVisible();
      return this.parseTotal(await this.resultsHeading.innerText());
    });
  }

  async sortByLowestPrice(): Promise<void> {
    const sortButton = this.page.getByTestId("sorters-dropdown-trigger");

    await expect(sortButton).toBeVisible();
    await sortButton.click();

    const lowestPriceOption = this.page.getByRole("radio", {
      name: /precio más bajo|lowest price/i,
    });

    await expect(lowestPriceOption).toBeVisible();
    await lowestPriceOption.click();

    await expect(this.page).toHaveURL((url) =>
      /price/i.test(url.searchParams.get("order") ?? ""),
    );

    await expect(this.propertyCards.first()).toBeVisible();
  }

  /**
   * Abre el primer alojamiento de la grilla. Booking abre la ficha en una
   * pestaña nueva: se captura con context.waitForEvent("page") y se devuelve
   * esa Page para crear el BookingDetailPage.
   */
  async openFirstHotel(): Promise<OpenHotelResult> {
    const firstCard = this.propertyCards.first();

    const hotelName = await test.step("Leer el nombre del primer alojamiento", async () => {
      await expect(firstCard).toBeVisible();
      const titleText = firstCard.getByTestId("title");
      await expect(titleText).toBeVisible();
      return (await titleText.innerText()).trim();
    });

    const hotelPage = await test.step(`Abrir "${hotelName}" en una pestaña nueva`, async () => {
      const hotelLink = firstCard.getByTestId("title-link");
      await expect(hotelLink).toBeVisible();

      // Se registra la espera ANTES del clic para no perder el evento.
      const newPagePromise = this.page.context().waitForEvent("page");
      await hotelLink.click();
      const newPage = await newPagePromise;

      await registerBookingModal(newPage);
      await newPage.waitForLoadState("domcontentloaded");
      await dismissBookingModalIfPresent(newPage);
      await expect(newPage).toHaveURL(/\/hotel\//);

      return newPage;
    });

    return {
      page: hotelPage,
      hotelName,
    };
  }

  private async applyFilter(
    filterName: RegExp,
    expectedFilter: string,
  ): Promise<void> {
    const filterCheckbox = this.page
      .getByRole("checkbox", { name: filterName })
      .first();

    await expect(this.resultsHeading).toBeVisible();
    const headingBefore = await this.resultsHeading.innerText();

    // Si se hace clic antes de que la página termine de hidratarse, Booking
    // ignora el clic: se reintenta hasta que el filtro aparezca en la URL.
    await expect(async () => {
      await this.dismissModalsIfPresent();

      if (!(await filterCheckbox.isChecked())) {
        await filterCheckbox.click();
      }

      await expect(this.page).toHaveURL(
        (url) =>
          (url.searchParams.get("nflt") ?? "").split(";").includes(expectedFilter),
        { timeout: 5_000 },
      );
    }).toPass({ timeout: 30_000 });

    await expect(filterCheckbox).toBeChecked();

    // Espera de la actualización AJAX: el total del título cambia cuando
    // llega la nueva grilla.
    await expect(this.resultsHeading).not.toHaveText(headingBefore, {
      timeout: 15_000,
    });
    await expect(this.propertyCards.first()).toBeVisible();
  }

  private parseTotal(headingText: string): number {
    const match = headingText.match(/([\d.,]+)\s+(alojamientos|properties)/i);

    if (!match) {
      throw new Error(`No se pudo leer el total de: "${headingText}"`);
    }

    return Number(match[1].replace(/[.,]/g, ""));
  }
}
