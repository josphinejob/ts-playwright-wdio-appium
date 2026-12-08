import { type Page } from '@playwright/test';
import { test, expect } from '../../fixtures';
import { HomePage } from '../../pages/home-page';

test.describe('Homepage', () => {
  // Quick feedback that the Playwright setup, fixtures, and browser can run a basic test.
  test(
    'test harness can navigate and assert',
    { tag: ['@sanity', '@homepage'] },
    async ({ page }: { page: Page }) => {
      const homePage = new HomePage(page);

      await homePage.open();

      const title = await page.title();
      expect(title).toBeTruthy();
    },
  );
});
