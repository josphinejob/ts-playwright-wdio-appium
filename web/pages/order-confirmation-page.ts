/**
 * OrderConfirmationPage - Thank you page after order placement.
 *
 * Locators and action methods for order confirmation page.
 * One method per user action. No assertions.
 */

import { type Page } from '@playwright/test';
import { BasePage } from './base-page';

export class OrderConfirmationPage extends BasePage {
  // Locators (private fields)
  private continueShoppingButton = 'a:has-text("Continue Shopping"), .continue-shopping';
  private viewOrderButton = 'a:has-text("View Order"), .view-order';

  constructor(page: Page) {
    super(page);
  }

  /**
   * Click continue shopping button.
   */
  async clickContinueShopping(): Promise<void> {
    await this.page.locator(this.continueShoppingButton).click();
  }

  /**
   * Click view order button.
   */
  async clickViewOrder(): Promise<void> {
    await this.page.locator(this.viewOrderButton).click();
  }
}
