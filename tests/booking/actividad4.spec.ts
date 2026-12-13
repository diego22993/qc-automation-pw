import { test } from "../fixtures/bookingFixtures";

test.describe("Actividad 4 - Validaciones negativas en el checkout", () => {
  test.describe.configure({ timeout: 150_000 });

  test(
    "no permite avanzar con Nombre, Apellido y Email vacíos",
    { tag: "@booking" },
    async ({ checkoutPage }) => {
      // checkoutPage ya hizo: búsqueda → ficha en pestaña nueva → reservar.
      await checkoutPage.submitEmptyForm();
      await checkoutPage.expectFormNotSubmitted();
      await checkoutPage.expectRequiredErrors();
    },
  );
});
