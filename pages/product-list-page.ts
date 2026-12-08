/**
 * ProductListPage (PLP) - Product listing and filtering.
 *
 * Locators and action methods for product list page.
 * One method per user action. No assertions.
 */

import { type Page } from '@playwright/test';
import { BasePage } from './base-page';

export class ProductListPage extends BasePage {
  // Locators (private fields)
  private productCard = '.product-card, [data-test="product-card"]';
  private quickAddButton = '.quick-add, [data-test="quick-add"]';
  private filterSection = '.filter-section, .facet';
  private filterOption = '.filter-option, input[type="checkbox"]';
  private clearFiltersButton = '.clear-filters, [data-test="clear-filters"]';
  private sortDropdown = 'select[name="sort"], .sort-dropdown';
  private nextPageButton = '.pagination-next, [rel="next"]';

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to product list page.
   * @param path - Category path (e.g., '/men', '/women/shoes')
   */
  async open(path: string = '/men'): Promise<void> {
    await this.goto(path);
  }

  /**
   * Click a product by name.
   * @param productName - Visible product name
   */
  async clickProduct(productName: string): Promise<void> {
    const product = this.page.locator(this.productCard).filter({ hasText: productName });
    await product.first().click();
  }

  /**
   * Click product by index.
   * @param index - Zero-based index
   */
  async clickProductByIndex(index: number): Promise<void> {
    await this.page.locator(this.productCard).nth(index).click();
  }

  /**
   * Click quick add button on a product.
   * @param productName - Visible product name
   */
  async clickQuickAdd(productName: string): Promise<void> {
    const product = this.page.locator(this.productCard).filter({ hasText: productName });
    await product.locator(this.quickAddButton).click();
  }

  /**
   * Apply a filter.
   * @param filterName - Filter section name (e.g., 'Size', 'Brand')
   * @param value - Filter value to select
   */
  async applyFilter(filterName: string, value: string): Promise<void> {
    const filter = this.page.locator(this.filterSection).filter({ hasText: filterName });
    await filter.locator(this.filterOption).filter({ hasText: value }).click();
  }

  /**
   * Clear all applied filters.
   */
  async clickClearFilters(): Promise<void> {
    await this.page.locator(this.clearFiltersButton).click();
  }

  /**
   * Select a sort option.
   * @param option - Sort option value (e.g., 'price-asc', 'newest')
   */
  async selectSortOption(option: string): Promise<void> {
    await this.page.locator(this.sortDropdown).selectOption(option);
  }

  /**
   * Click next page in pagination.
   */
  async clickNextPage(): Promise<void> {
    await this.page.locator(this.nextPageButton).click();
  }
}
