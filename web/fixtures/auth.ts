import { testUsers } from '../test-data/users';
import { LoginPage } from '../pages/login-page';
import { siteAccessFixture } from './site-access';

type AuthFixtures = {
  loggedIn: boolean;
};

export const authFixture = siteAccessFixture.extend<AuthFixtures>({
  loggedIn: [
    async ({ page }, use) => {
      const user = testUsers.standard;
      if (!user.email || !user.password) {
        throw new Error(
          'TEST_EMAIL and TEST_PASSWORD environment variables are required for logged-in tests',
        );
      }

      const loginPage = new LoginPage(page);

      await loginPage.open();
      await loginPage.fillEmail(user.email);
      await loginPage.fillPassword(user.password);
      await loginPage.clickLogin();

      await page.waitForURL(/account|welcome/i);

      await use(true);
    },
    { auto: false },
  ],
});

export const test = authFixture;
