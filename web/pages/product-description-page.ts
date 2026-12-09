/**
 * ProductDescriptionPage (PDP) - Product details and add to bag.
 *
 * Locators and action methods for product description page.
 * One method per user action. No assertions.
 */

import { type Page } from '@playwright/test';
import { BasePage } from './base-page';

export class ProductDescriptionPage extends BasePage {
  // Locators (private fields)
  private colourOption = '.colour-option, .color-swatch, [data-colour]';
  private sizeOption = '.size-option, .size-button, [data-size]';
  private sizeGuideLink = '.size-guide, .size-chart-link';
  private addToBagButton = '.add-to-bag, .add-to-cart, button:has-text("Add to Bag")';
  private viewBagButton = '.view-bag, .go-to-bag, a[href*="/bag"]';
  private storeAvailabilityButton =
    '.store-availability, .check-stores, button:has-text("Check Store")';
  private quantityInput = 'input[name="quantity"], input[type="number"]';
  private quantityDecrease = '.qty-minus, .decrease, button:has-text("-")';
  private quantityIncrease = '.qty-plus, .increase, button:has-text("+")';

  constructor(page: Page) {
    super(page);
  }

  /**
   * Select a colour option.
   * @param colour - Colour name or value
   */
  async selectColour(colour: string): Promise<void> {
    const option = this.page.locator(this.colourOption).filter({ hasText: colour });
    await option.first().click();
  }

  /**
   * Select a size.
   * @param size - Size value (e.g., 'UK 9', 'M', 'L')
   */
  async selectSize(size: string): Promise<void> {
    await this.page.locator(this.sizeOption).filter({ hasText: size }).click();
  }

  /**
   * Click size guide link.
   */
  async clickSizeGuide(): Promise<void> {
    await this.page.locator(this.sizeGuideLink).click();
  }

  /**
   * Click store availability button.
   */
  async clickStoreAvailability(): Promise<void> {
    await this.page.locator(this.storeAvailabilityButton).click();
  }

  /**
   * Set quantity value.
   * @param quantity - Quantity number
   */
  async setQuantity(quantity: number): Promise<void> {
    await this.page.locator(this.quantityInput).fill(quantity.toString());
  }

  /**
   * Click quantity decrease button.
   */
  async clickQuantityDecrease(): Promise<void> {
    await this.page.locator(this.quantityDecrease).click();
  }

  /**
   * Click quantity increase button.
   */
  async clickQuantityIncrease(): Promise<void> {
    await this.page.locator(this.quantityIncrease).click();
  }

  /**
   * Click add to bag button.
   */
  async clickAddToBag(): Promise<void> {
    await this.page.locator(this.addToBagButton).click();
  }

  /**
   * Click view bag button.
   */
  async clickViewBag(): Promise<void> {
    await this.page.locator(this.viewBagButton).click();
  }
}
