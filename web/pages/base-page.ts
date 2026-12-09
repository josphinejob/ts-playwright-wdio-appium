import { type Page } from '@playwright/test';

export abstract class BasePage {
  protected page: Page;

  // Prefer accessible names, with SVG class names as a fallback for icon buttons.
  private readonly arrowSelector = [
    '[aria-label*="arrow" i]',
    '[title*="arrow" i]',
    '[data-testid*="arrow" i]',
    'button:has(svg[class*="arrow" i])',
    '[role="button"]:has(svg[class*="arrow" i])',
    'a:has(svg[class*="arrow" i])',
    '[role="link"]:has(svg[class*="arrow" i])',
  ].join(', ');

  private readonly chevronSelector = [
    '[aria-label*="chevron" i]',
    '[title*="chevron" i]',
    '[data-testid*="chevron" i]',
    'button:has(svg[class*="chevron" i])',
    '[role="button"]:has(svg[class*="chevron" i])',
    'a:has(svg[class*="chevron" i])',
    '[role="link"]:has(svg[class*="chevron" i])',
  ].join(', ');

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

  async goBack(): Promise<void> {
    await this.page.goBack({ waitUntil: 'domcontentloaded' });
  }

  async clickBackButton(): Promise<void> {
    const buttons = this.page.getByRole('button', { name: /back/i });
    const links = this.page.getByRole('link', { name: /back/i });
    await buttons.or(links).filter({ visible: true }).first().click();
  }

  async clickFirstVisibleArrow(): Promise<void> {
    await this.clickFirstVisibleIcon(this.arrowSelector);
  }

  async clickFirstVisibleChevron(): Promise<void> {
    await this.clickFirstVisibleIcon(this.chevronSelector);
  }

  async clickCloseButton(): Promise<void> {
    await this.clickButtonByName('Close');
  }

  async clickOkButton(): Promise<void> {
    await this.clickButtonByName('OK');
  }

  async clickCancelButton(): Promise<void> {
    await this.clickButtonByName('Cancel');
  }

  async clickDoneButton(): Promise<void> {
    await this.clickButtonByName('Done');
  }

  async closeKeyboard(): Promise<void> {
    const focusedElement = this.page.locator(':focus');
    if (await focusedElement.count()) {
      // Blurring the active control dismisses the virtual keyboard in mobile browsers.
      await focusedElement.evaluate((element) => {
        if (element instanceof HTMLElement) {
          element.blur();
        }
      });
    }
  }

  async clickOnText(text: string): Promise<void> {
    await this.page.getByText(text, { exact: true }).first().click();
  }

  async clickOnButtonWithText(text: string): Promise<void> {
    await this.clickButtonByName(text);
  }

  async clickOnLinkWithText(text: string): Promise<void> {
    await this.page.getByRole('link', { name: text, exact: true }).first().click();
  }

  async fillInputField(selector: string, text: string): Promise<void> {
    await this.page.locator(selector).fill(text);
  }

  async typeCharactersIntoInputField(selector: string, text: string): Promise<void> {
    await this.page.locator(selector).pressSequentially(text);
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

  private async clickFirstVisibleIcon(selector: string): Promise<void> {
    // Filter before first() so a hidden match cannot mask the first visible icon.
    await this.page.locator(selector).filter({ visible: true }).first().click();
  }

  private async clickButtonByName(name: string): Promise<void> {
    await this.page.getByRole('button', { name, exact: true }).first().click();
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
