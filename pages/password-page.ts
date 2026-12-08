import { type Page } from '@playwright/test';
import { BasePage } from './base-page';

export class PasswordPage extends BasePage {
  private passwordLoginLink = 'Enter password to login';
  private passwordInput = 'input[name="password"], input[type="password"]';
  private submitButton = 'button[type="submit"], button:has-text("Enter")';

  constructor(page: Page) {
    super(page);
  }

  async isPasswordLoginLinkVisible(): Promise<boolean> {
    return this.page.getByRole('link', { name: this.passwordLoginLink, exact: true }).isVisible();
  }

  async clickPasswordLoginLink(): Promise<void> {
    await this.page.getByRole('link', { name: this.passwordLoginLink, exact: true }).click();
  }

  async fillPassword(password: string): Promise<void> {
    await this.page.locator(this.passwordInput).first().fill(password);
  }

  async submitPassword(): Promise<void> {
    const submitButton = this.page.locator(this.submitButton);
    if (await submitButton.isVisible({ timeout: 1000 }).catch(() => false)) {
      await submitButton.click();
    } else {
      await this.page.locator(this.passwordInput).first().press('Enter');
    }
  }
}
