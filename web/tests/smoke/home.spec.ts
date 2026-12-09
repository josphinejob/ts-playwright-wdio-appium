import { type Page } from '@playwright/test';
import { test, expect } from '../../fixtures';
import { HomePage } from '../../pages/home-page';

test.describe('Homepage', () => {
  test(
    'homepage is displayed when the application launches',
    { tag: ['@sanity', '@homepage'] },
    async ({ page }: { page: Page }) => {
      const homePage = new HomePage(page);

      await homePage.open();

      const title = await page.title();
      expect(title).toBeTruthy();
    },
  );
});
