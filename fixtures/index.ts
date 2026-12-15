/**
 * Punto de entrada único de los fixtures.
 * Los specs importan desde aquí en lugar de "@playwright/test":
 *   import { test, expect } from "../../fixtures";
 */
export { test } from "./auth.fixture";
export { expect } from "@playwright/test";
export { SAUCE_USERS } from "../config/saucedemo.config";
