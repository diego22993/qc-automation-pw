import { defineConfig, devices } from "@playwright/test";

// Config SOLO para la tarea de Booking: reportes con evidencia (capturas, video, trace).
// No modifica playwright.config.ts, que usan las demás clases.
export default defineConfig({
  testDir: "./tests/Booking-Tarea",
  timeout: 90_000,
  workers: 1, // Booking es sensible a ejecuciones en paralelo
  retries: 0,
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report-booking-tarea", open: "never" }],
  ],
  outputDir: "test-results-booking-tarea",
  use: {
    screenshot: "on", // captura al final de cada test (pasa o falla)
    video: "on",
    trace: "on",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
