/**
 * Direct page-scrolling actions. These perform a single movement and do not
 * wait for lazy-loaded content; use scrollUntilVisible when content loads as
 * the page scrolls.
 */

import { type Page, type Locator } from '@playwright/test';

type ScrollDirection = 'up' | 'down';

function validateScrollCount(count: number): void {
  if (!Number.isInteger(count) || count < 1) {
    throw new RangeError('count must be a positive integer');
  }
}

async function scrollByViewport(
  page: Page,
  direction: ScrollDirection,
  count: number,
): Promise<void> {
  validateScrollCount(count);
  const viewport = page.viewportSize();
  if (!viewport) {
    throw new Error('Unable to determine the page viewport size for scrolling');
  }

  await page.mouse.move(Math.round(viewport.width / 2), Math.round(viewport.height / 2));
  const deltaY = Math.round(viewport.height * 0.8) * (direction === 'up' ? -1 : 1);
  for (let scrollCount = 0; scrollCount < count; scrollCount++) {
    await page.mouse.wheel(0, deltaY);
  }
}

/**
 * Scroll to the bottom of the page.
 * This can trigger lazy loading but does not wait for newly loaded content.
 *
 * @param page - Playwright page to scroll.
 */
export async function scrollToBottom(page: Page): Promise<void> {
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
}

/**
 * Scroll an element into view.
 *
 * @param locator - Playwright locator for the element to reveal.
 */
export async function scrollToElement(locator: Locator): Promise<void> {
  await locator.scrollIntoViewIfNeeded();
}

/**
 * Scroll the page up using a wheel event at the viewport center.
 *
 * Each event scrolls by 80% of the viewport height.
 *
 * @param page - Playwright page to scroll.
 * @param count - Number of wheel events; defaults to one.
 * @throws RangeError if count is not a positive integer.
 * @throws Error if the page viewport size is unavailable.
 */
export async function scrollUp(page: Page, count = 1): Promise<void> {
  await scrollByViewport(page, 'up', count);
}

/**
 * Scroll the page down using wheel events at the viewport center.
 *
 * Each event scrolls by 80% of the viewport height.
 *
 * @param page - Playwright page to scroll.
 * @param count - Number of wheel events; defaults to one.
 * @throws RangeError if count is not a positive integer.
 * @throws Error if the page viewport size is unavailable.
 */
export async function scrollDown(page: Page, count = 1): Promise<void> {
  await scrollByViewport(page, 'down', count);
}

/**
 * Scroll to the top of the page.
 *
 * @param page - Playwright page to scroll.
 */
export async function scrollToTop(page: Page): Promise<void> {
  await page.evaluate(() => window.scrollTo(0, 0));
}

/**
 * Scroll directly to the top edge of the page.
 *
 * @param page - Playwright page to scroll.
 */
export async function scrollUpToEnd(page: Page): Promise<void> {
  await scrollToTop(page);
}

/**
 * Scroll directly to the bottom edge of the page.
 *
 * @param page - Playwright page to scroll.
 */
export async function scrollDownToEnd(page: Page): Promise<void> {
  await scrollToBottom(page);
}

export interface ScrollUntilVisibleOptions {
  /** Maximum number of scroll attempts */
  maxScrolls?: number;
  /** Pixels to scroll per step */
  step?: number;
  /** Timeout for waiting on content load */
  loadTimeout?: number;
}

/**
 * Incrementally scroll until the target is visible, waiting for lazy-loaded
 * content when the page reaches its bottom.
 *
 * Stops early if the page height does not grow at the bottom. Playwright
 * discourages networkidle - use polling instead.
 *
 * @param page - Playwright page
 * @param target - Locator to make visible
 * @param options - Maximum attempts, scroll distance per attempt, and load timeout
 * @throws Error if target is not visible after maxScrolls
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
