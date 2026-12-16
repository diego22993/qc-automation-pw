import { Locator, Page } from "@playwright/test";

export type SocialNetwork = "x" | "facebook" | "linkedin";

export class SauceSocialLinksPage {
  private readonly page: Page;
  private readonly footer: Locator;

  constructor(page: Page) {
    this.page = page;
    this.footer = page.locator('[data-test="footer"]');
  }

  getLink(network: SocialNetwork): Locator {
    return this.footer.locator(`[data-test="social-${network}"]`);
  }

  async getHref(network: SocialNetwork): Promise<string | null> {
    return this.getLink(network).getAttribute("href");
  }

  async getTarget(network: SocialNetwork): Promise<string | null> {
    return this.getLink(network).getAttribute("target");
  }

  async openSocialLink(network: SocialNetwork): Promise<Page> {
    await this.getLink(network).scrollIntoViewIfNeeded();
    const [popup] = await Promise.all([
      this.page.context().waitForEvent("page"),
      this.getLink(network).click(),
    ]);
    await popup.waitForLoadState("domcontentloaded");
    return popup;
  }
}