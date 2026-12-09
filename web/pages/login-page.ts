/**
 * LoginPage - User authentication.
 *
 * Locators and action methods for login page.
 * One method per user action. No assertions.
 */

import { type Page } from '@playwright/test';
import { BasePage } from './base-page';

export class LoginPage extends BasePage {
  // Locators (private fields)
  private emailInput = 'input[name="email"], input[type="email"], input[id*="email"]';
  private passwordInput = 'input[name="password"], input[type="password"]';
  private loginButton =
    'button[type="submit"], button:has-text("Sign In"), button:has-text("Login")';
  private forgotPasswordLink = 'a:has-text("Forgot"), a[href*="password"]';
  private createAccountLink = 'a:has-text("Create Account"), a:has-text("Register")';

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to login page.
   */
  async open(): Promise<void> {
    await this.goto('/account/login');
  }

  /**
   * Fill email field.
   * @param email - Email address
   */
  async fillEmail(email: string): Promise<void> {
    await this.page.locator(this.emailInput).fill(email);
  }

  /**
   * Fill password field.
   * @param password - Password
   */
  async fillPassword(password: string): Promise<void> {
    await this.page.locator(this.passwordInput).fill(password);
  }

  /**
   * Click login button.
   */
  async clickLogin(): Promise<void> {
    await this.page.locator(this.loginButton).click();
  }

  /**
   * Click forgot password link.
   */
  async clickForgotPassword(): Promise<void> {
    await this.page.locator(this.forgotPasswordLink).click();
  }

  /**
   * Click create account link.
   */
  async clickCreateAccount(): Promise<void> {
    await this.page.locator(this.createAccountLink).click();
  }
}
