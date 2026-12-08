import { test as base } from '@playwright/test';
import { PasswordPage } from '../pages/password-page';

export const siteAccessFixture = base.extend({
  page: async ({ page }, use) => {
    const sitePassword = process.env.SITE_PASSWORD;

    await page.goto('/');

    const passwordPage = new PasswordPage(page);
    if (await passwordPage.isPasswordLoginLinkVisible()) {
      if (!sitePassword) {
        throw new Error(
          'SITE_PASSWORD environment variable is required for password-protected test sites',
        );
      }

      await passwordPage.clickPasswordLoginLink();
      await passwordPage.fillPassword(sitePassword);
      await passwordPage.submitPassword();

      await page.waitForURL(/^((?!password).)*$/, { timeout: 10000 });
    }

    await use(page);
  },
});

export const test = siteAccessFixture;
export { expect } from '@playwright/test';
