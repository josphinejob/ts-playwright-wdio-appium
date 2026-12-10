/**
 * BagPage - Shopping bag/cart management.
 *
 * A shopping bag is also commonly called a cart.
 * Locators and action methods for bag page.
 * One method per user action. No assertions.
 */

import { type Page } from '@playwright/test';
import { BasePage } from './base-page';

export class BagPage extends BasePage {
  // Locators (private fields)
  private bagItem = '.bag-item, .cart-item, .product-row';
  private bagItemName = '.bag-item-name, .item-name, .product-name';
  private quantityDecrease = '.qty-minus, .decrease, button:has-text("-")';
  private quantityIncrease = '.qty-plus, .increase, button:has-text("+")';
  private removeItemButton = '.remove-item, .remove, [aria-label="Remove"]';
  private checkoutButton =
    '.checkout-button, .checkout, a[href*="/checkout"], button:has-text("Checkout")';
  private continueShoppingLink = '.continue-shopping, a:has-text("Continue Shopping")';
  private promoCodeInput = '.promo-code, .discount-code, input[name="discount"]';
  private applyPromoButton = '.apply-promo, .apply-discount';

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to bag page.
   */
  async open(): Promise<void> {
    await this.goto('/bag');
  }

  /**
   * Click on a bag item by name.
   * @param itemName - Product name
   */
  async clickItem(itemName: string): Promise<void> {
    const item = this.page.locator(this.bagItem).filter({ hasText: itemName });
    await item.locator(this.bagItemName).click();
  }

  async getBagItemNames(): Promise<string[]> {
    const names = await this.page.locator(this.bagItemName).allTextContents();
    return names.map((name) => name.trim()).filter(Boolean);
  }

  /**
   * Decrease quantity for an item.
   * @param itemName - Product name
   */
  async clickQuantityDecrease(itemName: string): Promise<void> {
    const item = this.page.locator(this.bagItem).filter({ hasText: itemName });
    await item.locator(this.quantityDecrease).click();
  }

  /**
   * Increase quantity for an item.
   * @param itemName - Product name
   */
  async clickQuantityIncrease(itemName: string): Promise<void> {
    const item = this.page.locator(this.bagItem).filter({ hasText: itemName });
    await item.locator(this.quantityIncrease).click();
  }

  /**
   * Remove an item from bag.
   * @param itemName - Product name
   */
  async clickRemoveItem(itemName: string): Promise<void> {
    const item = this.page.locator(this.bagItem).filter({ hasText: itemName });
    await item.locator(this.removeItemButton).click();
  }

  /**
   * Remove first item from bag.
   */
  async clickRemoveFirstItem(): Promise<void> {
    await this.page.locator(this.removeItemButton).first().click();
  }

  /**
   * Enter promo code.
   * @param code - Promo/discount code
   */
  async fillPromoCode(code: string): Promise<void> {
    await this.page.locator(this.promoCodeInput).fill(code);
  }

  /**
   * Click apply promo button.
   */
  async clickApplyPromo(): Promise<void> {
    await this.page.locator(this.applyPromoButton).click();
  }

  /**
   * Click checkout button.
   */
  async clickCheckout(): Promise<void> {
    await this.page.locator(this.checkoutButton).click();
  }

  /**
   * Click continue shopping link.
   */
  async clickContinueShopping(): Promise<void> {
    await this.page.locator(this.continueShoppingLink).click();
  }
}
