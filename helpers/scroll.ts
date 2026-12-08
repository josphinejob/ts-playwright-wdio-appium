/**
 * Scroll helpers for lazy-loaded content.
 *
 * Playwright discourages networkidle - use polling instead.
 */

import { type Page, type Locator } from '@playwright/test';

export interface ScrollUntilVisibleOptions {
  /** Maximum number of scroll attempts */
  maxScrolls?: number;
  /** Pixels to scroll per step */
  step?: number;
  /** Timeout for waiting on content load */
  loadTimeout?: number;
}

/**
 * Scroll until target element is visible.
 * Stops early if end of content is reached.
 *
 * @param page - Playwright page
 * @param target - Locator to find
 * @param options - Scroll configuration
 * @throws Error if target not found after maxScrolls
 */
export async function scrollUntilVisible(
  page: Page,
  target: Locator,
  { maxScrolls = 30, step = 1500, loadTimeout = 3000 }: ScrollUntilVisibleOptions = {},
): Promise<void> {
  const getPageHeight = () => page.evaluate(() => document.documentElement.scrollHeight);

  const atBottom = () =>
    page.evaluate(
      () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2,
    );

  for (let i = 0; i < maxScrolls; i++) {
    // Check if target is visible
    if (await target.first().isVisible()) {
      return;
    }

    const beforeHeight = await getPageHeight();
    await page.mouse.wheel(0, step);

    // At bottom: wait for lazy content to load
    if (await atBottom()) {
      const grew = await page
        .waitForFunction((h) => document.documentElement.scrollHeight > h, beforeHeight, {
          timeout: loadTimeout,
        })
        .then(
          () => true,
          () => false,
        );

      // No new content loaded - end of list
      if (!grew) break;
    }
  }

  // Final check
  if (await target.first().isVisible()) {
    return;
  }

  throw new Error(`Target not found: reached end of content after ${maxScrolls} scrolls`);
}

/**
 * Scroll up by a specific amount.
 * Useful after scrolling to bottom.
 */
export async function scrollUp(page: Page, pixels = 500): Promise<void> {
  await page.mouse.wheel(0, -pixels);
}

/**
 * Scroll to top of page.
 */
export async function scrollToTop(page: Page): Promise<void> {
  await page.evaluate(() => window.scrollTo(0, 0));
}
