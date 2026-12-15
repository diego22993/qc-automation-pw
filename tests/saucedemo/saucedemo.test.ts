import { test } from "@playwright/test";
import { loginToInventory } from "./helpers/sauceDemoTestHelpers";

test.describe("SauceDemo - Clase 5 POM (ejercicios 22-25)", { tag: "@saucedemo" }, () => {
  test("Ejercicio 22: ordenar por precio ascendente", async ({ page }) => {
    const inventory = await loginToInventory(page);
    await test.step("Ordenar por Price (low to high) y validar lohi", async () => {
      await inventory.sortBy("Price (low to high)", "lohi");
    });
  });

  test("Ejercicio 23: ordenar por nombre descendente", async ({ page }) => {
    const inventory = await loginToInventory(page);
    await test.step("Ordenar por Name (Z to A) y validar za", async () => {
      await inventory.sortBy("Name (Z to A)", "za");
    });
  });

  test("Ejercicio 24: filtrar Sauce Labs Onesie", async ({ page }) => {
    const inventory = await loginToInventory(page);
    await test.step("Validar que solo una tarjeta coincide y es visible", async () => {
      await inventory.expectOnlyProduct("Sauce Labs Onesie");
    });
  });

  test("Ejercicio 25: agregar Bike Light y validar badge", async ({ page }) => {
    const inventory = await loginToInventory(page);
    await test.step("Agregar Sauce Labs Bike Light al carrito", async () => {
      await inventory.addProductToCart("Sauce Labs Bike Light");
    });
    await test.step("Validar que el badge del carrito muestra 1", async () => {
      await inventory.expectCartCount(1);
    });
  });
});