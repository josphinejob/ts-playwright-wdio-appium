/**
 * StoreLocatorPage - Find stores and check product availability.
 *
 * Locators and action methods for store availability and click & collect.
 * One method per user action. No assertions.
 */

import { type Page } from '@playwright/test';
import { BasePage } from './base-page';

export class StoreLocatorPage extends BasePage {
  // Locators (private fields)
  private locationInput =
    'input[name="location"], input[placeholder*="postcode"], input[placeholder*="suburb"]';
  private searchButton = 'button:has-text("Search"), button:has-text("Find")';
  private storeResult = '.store-result, .store-item, [data-store]';
  private storeName = '.store-name, .store-title';
  private selectStoreButton = 'button:has-text("Select"), button:has-text("Choose")';

  constructor(page: Page) {
    super(page);
  }

  /**
   * Fill location search field.
   * @param location - Postcode or suburb
   */
  async fillLocation(location: string): Promise<void> {
    await this.page.locator(this.locationInput).fill(location);
  }

  /**
   * Click search button.
   */
  async clickSearch(): Promise<void> {
    await this.page.locator(this.searchButton).click();
  }

  /**
   * Select a store by name.
   * @param storeName - Store name
   */
  async selectStore(storeName: string): Promise<void> {
    const store = this.page.locator(this.storeResult).filter({ hasText: storeName });
    await store.locator(this.selectStoreButton).click();
  }

  /**
   * Select first available store.
   */
  async selectFirstStore(): Promise<void> {
    await this.page.locator(this.selectStoreButton).first().click();
  }

  /**
   * Click on a store result to view details.
   * @param storeName - Store name
   */
  async clickStore(storeName: string): Promise<void> {
    const store = this.page.locator(this.storeResult).filter({ hasText: storeName });
    await store.locator(this.storeName).click();
  }
}
