/**
 * GiftCardPage - Gift card product page (digital and physical).
 *
 * Locators and action methods for gift card selection and purchase.
 * One method per user action. No assertions.
 */

import { type Page } from '@playwright/test';
import { BasePage } from './base-page';

export class GiftCardPage extends BasePage {
  // Locators (private fields)
  private digitalTab = 'button[name="digital"], [data-testid="digital-tab"]';
  private physicalTab = 'button[name="physical"], [data-testid="physical-tab"]';
  private amountOption = '[data-testid="amount-option"], .amount-option';
  private customAmountInput = 'input[name="amount"], input[placeholder*="amount"]';
  private recipientEmailInput = 'input[name="recipientEmail"], input[id*="recipient-email"]';
  private recipientNameInput = 'input[name="recipientName"], input[id*="recipient-name"]';
  private senderNameInput = 'input[name="senderName"], input[id*="sender-name"]';
  private messageTextarea = 'textarea[name="message"], textarea[id*="message"]';
  private addToBagButton = '.add-to-bag, button:has-text("Add to Bag")';

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to digital gift card page.
   */
  async openDigital(): Promise<void> {
    await this.goto('/gift-cards/digital');
  }

  /**
   * Navigate to physical gift card page.
   */
  async openPhysical(): Promise<void> {
    await this.goto('/gift-cards/physical');
  }

  /**
   * Click digital gift card tab.
   */
  async clickDigitalTab(): Promise<void> {
    await this.page.locator(this.digitalTab).click();
  }

  /**
   * Click physical gift card tab.
   */
  async clickPhysicalTab(): Promise<void> {
    await this.page.locator(this.physicalTab).click();
  }

  /**
   * Select a preset amount option.
   * @param amount - Amount text (e.g., '$50', '50')
   */
  async selectAmount(amount: string): Promise<void> {
    await this.page.locator(this.amountOption).filter({ hasText: amount }).click();
  }

  /**
   * Fill custom amount.
   * @param amount - Custom amount value
   */
  async fillCustomAmount(amount: string): Promise<void> {
    await this.page.locator(this.customAmountInput).fill(amount);
  }

  /**
   * Fill recipient email.
   * @param email - Recipient email address
   */
  async fillRecipientEmail(email: string): Promise<void> {
    await this.page.locator(this.recipientEmailInput).fill(email);
  }

  /**
   * Fill recipient name.
   * @param name - Recipient name
   */
  async fillRecipientName(name: string): Promise<void> {
    await this.page.locator(this.recipientNameInput).fill(name);
  }

  /**
   * Fill sender name.
   * @param name - Sender name
   */
  async fillSenderName(name: string): Promise<void> {
    await this.page.locator(this.senderNameInput).fill(name);
  }

  /**
   * Fill message.
   * @param message - Gift card message
   */
  async fillMessage(message: string): Promise<void> {
    await this.page.locator(this.messageTextarea).fill(message);
  }

  /**
   * Click add to bag button.
   */
  async clickAddToBag(): Promise<void> {
    await this.page.locator(this.addToBagButton).click();
  }
}
