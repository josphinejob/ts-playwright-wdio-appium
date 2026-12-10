/**
 * HomePage - Entry point to the site.
 *
 * Locators and action methods for the homepage.
 * One method per user action. No assertions.
 */

import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base-page';

export class HomePage extends BasePage {
  // Locators (private fields)
  private heroCTA = '.hero-cta, .banner-cta, .cta-button';
  private categoryTile = '.category-tile, .category-card, a[href*="/men"], a[href*="/women"]';
  private trendingProduct = '.trending-product, .product-card';
  private loginActions: Locator;

  constructor(page: Page) {
    super(page);
    this.loginActions = page
      .getByRole('link', { name: /log\s*in|sign\s*in|login/i })
      .or(page.getByRole('button', { name: /log\s*in|sign\s*in|login/i }));
  }

  /**
   * Navigate to homepage.
   */
  async open(): Promise<void> {
    await this.goto('/');
  }

  async isLoginActionVisible(): Promise<boolean> {
    return (await this.loginActions.filter({ visible: true }).count()) > 0;
  }

  /**
   * Click hero CTA button.
   */
  async clickHeroCTA(): Promise<void> {
    await this.page.locator(this.heroCTA).click();
  }

  /**
   * Click a category tile by name.
   * @param categoryName - Visible text of the category (e.g., 'Men', 'Women')
   */
  async clickCategory(categoryName: string): Promise<void> {
    const category = this.page.locator(this.categoryTile).filter({ hasText: categoryName });
    await category.first().click();
  }

  /**
   * Click a trending product by index.
   * @param index - Zero-based index of the product
   */
  async clickTrendingProduct(index: number = 0): Promise<void> {
    await this.page.locator(this.trendingProduct).nth(index).click();
  }
}
