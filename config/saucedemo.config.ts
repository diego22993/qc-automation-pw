/**
 * Configuración centralizada de SauceDemo.
 * Un solo lugar para la URL base, las rutas y los usuarios de prueba.
 * Las credenciales pueden sobrescribirse con variables de entorno
 * (SAUCE_USERNAME / SAUCE_PASSWORD) sin tocar el código.
 */
export const SAUCE_BASE_URL = "https://www.saucedemo.com";

export const SAUCE_ROUTES = {
  login: "/",
  inventory: "/inventory.html",
  cart: "/cart.html",
  checkoutStepOne: "/checkout-step-one.html",
  checkoutStepTwo: "/checkout-step-two.html",
  checkoutComplete: "/checkout-complete.html",
} as const;

export interface SauceCredentials {
  username: string;
  password: string;
}

const DEFAULT_PASSWORD = process.env.SAUCE_PASSWORD ?? "secret_sauce";

/** Usuarios disponibles en SauceDemo, listos para usar con `test.use({ sauceUser })`. */
export const SAUCE_USERS = {
  standard: {
    username: process.env.SAUCE_USERNAME ?? "standard_user",
    password: DEFAULT_PASSWORD,
  },
  lockedOut: { username: "locked_out_user", password: DEFAULT_PASSWORD },
  problem: { username: "problem_user", password: DEFAULT_PASSWORD },
  performanceGlitch: { username: "performance_glitch_user", password: DEFAULT_PASSWORD },
  error: { username: "error_user", password: DEFAULT_PASSWORD },
  visual: { username: "visual_user", password: DEFAULT_PASSWORD },
} satisfies Record<string, SauceCredentials>;
