import { type Locator, type Page } from "@playwright/test";

const registeredPages = new WeakSet<Page>();

function signInModalCloseButton(page: Page): Locator {
  return page.getByRole("button", {
    name: /^(Dismiss sign-in info\.?|Ignorar información sobre el inicio de sesión\.?)$/i,
  });
}

// Cierra el modal de login sin bloquear: si el clic no se puede hacer en
// 5 s (botón animándose o tapado) se intenta con Escape y se sigue.
async function closeSignInModal(page: Page, closeButton: Locator): Promise<void> {
  try {
    await closeButton.click({ timeout: 5_000 });
  } catch {
    await page.keyboard.press("Escape").catch(() => {});
  }
}

export async function registerBookingModal(page: Page): Promise<void> {
  if (registeredPages.has(page)) return;

  const closeButton = signInModalCloseButton(page);

  // noWaitAfter: no esperar a que el modal desaparezca. Si se queda visible,
  // el handler volverá a correr en la próxima acción en lugar de bloquearla.
  await page.addLocatorHandler(
    closeButton,
    async () => {
      await closeSignInModal(page, closeButton);
    },
    { noWaitAfter: true },
  );

  registeredPages.add(page);
}

export async function dismissBookingModalIfPresent(page: Page): Promise<void> {
  const closeButton = signInModalCloseButton(page);

  if (await closeButton.isVisible()) {
    await closeSignInModal(page, closeButton);
    await closeButton
      .waitFor({ state: "hidden", timeout: 5_000 })
      .catch(() => {});
  }
}
