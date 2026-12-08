import { type Page, type Locator } from '@playwright/test';

export abstract class BasePage {
  protected page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Navigate to a path within the site.
   * @param path - URL path (e.g., '/men', '/cart')
   */
  async goto(path: string = '/'): Promise<void> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  /**
   * Scroll to the bottom of the page.
   * Useful for triggering lazy-loaded content.
   */
  async scrollToBottom(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }

  /**
   * Scroll an element into view.
   * @param locator - The element to scroll into view
   */
  async scrollToElement(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
  }

  /**
   * Get current page URL.
   */
  get url(): string {
    return this.page.url();
  }

  /**
   * Reload the current page.
   */
  async reload(): Promise<void> {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
  }

  /**
   * Dismiss conditional alert if present.
   * Example: feature-flagged alerts that appear between actions.
   * This is an interception point - tests don't need to know about it.
   */
  async dismissAlertIfPresent(alertSelector: string, dismissButtonSelector: string): Promise<void> {
    const alert = this.page.locator(alertSelector);
    if (await alert.isVisible({ timeout: 2000 }).catch(() => false)) {
      await this.page.locator(dismissButtonSelector).click();
    }
  }
}
