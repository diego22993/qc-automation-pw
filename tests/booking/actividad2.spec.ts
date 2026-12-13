import { expect, test } from "../fixtures/bookingFixtures";

test.describe("Actividad 2 - Filtros y validación de resultados", () => {
  test.describe.configure({ timeout: 120_000 });

  test(
    "aplica 'Cancelación gratis' y 'Muy bien: 8 o más' y hay resultados",
    { tag: "@booking" },
    async ({ page, searchResultsPage }) => {
      // searchResultsPage ya trae hecha la búsqueda de la Actividad 1.
      const totalWithoutFilters = await searchResultsPage.getTotalResults();

      await searchResultsPage.applyFreeCancellationFilter();
      const totalWithFreeCancellation = await searchResultsPage.getTotalResults();

      await searchResultsPage.applyRatingFilter();
      const totalWithBothFilters = await searchResultsPage.getTotalResults();

      const resultsCount = await searchResultsPage.getResultsCount();

      await test.step("Verificar que los filtros redujeron los resultados", async () => {
        expect(totalWithFreeCancellation).toBeLessThan(totalWithoutFilters);
        expect(totalWithBothFilters).toBeLessThan(totalWithFreeCancellation);
      });

      await test.step("Verificar que ambos filtros siguen aplicados", async () => {
        const filters = (
          new URL(page.url()).searchParams.get("nflt") ?? ""
        ).split(";");
        expect(filters).toEqual(
          expect.arrayContaining(["fc=2", "review_score=80"]),
        );
      });

      await test.step(`Verificar que hay resultados (grilla: ${resultsCount})`, async () => {
        expect(resultsCount).toBeGreaterThan(0);
        expect(totalWithBothFilters).toBeGreaterThan(0);
      });

      test.info().annotations.push({
        type: "totales",
        description: `Sin filtros: ${totalWithoutFilters} → cancelación gratis: ${totalWithFreeCancellation} → + 8 o más: ${totalWithBothFilters}. Tarjetas en la grilla: ${resultsCount}.`,
      });
    },
  );
});
