import { browser } from '@wdio/globals';

type ScrollDirection = 'up' | 'down';

function validateScrollCount(count: number): void {
  if (!Number.isInteger(count) || count < 1) {
    throw new RangeError('count must be a positive integer');
  }
}

async function swipe(direction: ScrollDirection): Promise<void> {
  const { width, height } = await browser.getWindowSize();
  if (width <= 0 || height <= 0) {
    throw new Error('Unable to determine the native screen size for scrolling');
  }

  const x = Math.round(width / 2);
  const y = Math.round(height / 2);
  const destinationY = Math.round(height * (direction === 'up' ? 0.2 : 0.8));
  await browser.swipe({
    from: { x, y },
    to: { x, y: destinationY },
    duration: 500,
  });
}

async function scrollToEdge(direction: ScrollDirection): Promise<void> {
  const maxSwipes = 100;

  for (let attempt = 0; attempt < maxSwipes; attempt++) {
    const sourceBeforeSwipe = await browser.getPageSource();
    await swipe(direction);
    if ((await browser.getPageSource()) === sourceBeforeSwipe) {
      return;
    }
  }

  const edge = direction === 'up' ? 'top' : 'bottom';
  throw new Error(`Unable to reach the ${edge} after ${maxSwipes} native swipes`);
}

/**
 * Swipe up from the middle of the screen the requested number of times.
 *
 * @param count - Number of upward swipes; defaults to one.
 * @throws RangeError if count is not a positive integer.
 */
export async function scrollUp(count = 1): Promise<void> {
  validateScrollCount(count);
  for (let swipeCount = 0; swipeCount < count; swipeCount++) {
    await swipe('up');
  }
}

/**
 * Swipe down from the middle of the screen the requested number of times.
 *
 * @param count - Number of downward swipes; defaults to one.
 * @throws RangeError if count is not a positive integer.
 */
export async function scrollDown(count = 1): Promise<void> {
  validateScrollCount(count);
  for (let swipeCount = 0; swipeCount < count; swipeCount++) {
    await swipe('down');
  }
}

/**
 * Swipe up until the native view reaches its top edge.
 *
 * Stops when a swipe no longer changes the native page source, or throws if
 * the edge is not detected within 100 swipes.
 */
export async function scrollUpToEnd(): Promise<void> {
  await scrollToEdge('up');
}

/**
 * Swipe down until the native view reaches its bottom edge.
 *
 * Stops when a swipe no longer changes the native page source, or throws if
 * the edge is not detected within 100 swipes.
 */
export async function scrollDownToEnd(): Promise<void> {
  await scrollToEdge('down');
}

export interface ScrollUntilVisibleOptions {
  /** Maximum number of swipe attempts */
  maxScrolls?: number;
  /** Maximum time to wait for the target after each swipe */
  loadTimeout?: number;
}

/**
 * Swipe through native content until a target matching the selector is displayed.
 * The selector should be a verified native selector, such as an accessibility ID.
 *
 * @param selector - Verified native selector for the target element.
 * @param options - Limits for swipe attempts and target-load waits.
 * @throws TypeError if selector is empty.
 * @throws RangeError if maxScrolls or loadTimeout is invalid.
 * @throws Error if the target is not displayed after the allowed swipes.
 */
export async function scrollUntilVisible(
  selector: string,
  { maxScrolls = 30, loadTimeout = 3000 }: ScrollUntilVisibleOptions = {},
): Promise<void> {
  if (!selector.trim()) {
    throw new TypeError('selector must be a non-empty native selector');
  }
  if (!Number.isInteger(maxScrolls) || maxScrolls < 0) {
    throw new RangeError('maxScrolls must be a non-negative integer');
  }
  if (!Number.isFinite(loadTimeout) || loadTimeout < 0) {
    throw new RangeError('loadTimeout must be a non-negative number');
  }

  const { width, height } = await browser.getWindowSize();
  if (width <= 0 || height <= 0) {
    throw new Error('Unable to determine the native screen size for scrolling');
  }

  const isTargetDisplayed = async (): Promise<boolean> => browser.$(selector).isDisplayed();
  const waitForTargetDisplayed = async (): Promise<boolean> => {
    const deadline = Date.now() + loadTimeout;

    while (true) {
      if (await isTargetDisplayed()) {
        return true;
      }

      const remaining = deadline - Date.now();
      if (remaining <= 0) {
        return false;
      }

      await browser.pause(Math.min(100, remaining));
    }
  };

  if (await isTargetDisplayed()) {
    return;
  }

  for (let scroll = 0; scroll < maxScrolls; scroll++) {
    await swipe('up');
    if (await waitForTargetDisplayed()) {
      return;
    }
  }

  throw new Error(`Target not found after ${maxScrolls} native scroll attempts`);
}
