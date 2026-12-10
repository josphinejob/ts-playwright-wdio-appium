import { type Browser, type BrowserContext } from '@playwright/test';
import { env, requiredEnv } from '../../shared/config/env';
import { LoginPage } from '../pages/login-page';
import { PasswordPage } from '../pages/password-page';
import { testUsers } from '../test-data/users';
import { authFixture } from './auth';

type EmptyFixtures = Record<never, never>;
type BrowserStorageState = Awaited<ReturnType<BrowserContext['storageState']>>;

export type WorkerAuth = {
  email: string;
  workerIndex: number;
  storageState: BrowserStorageState;
};

type WorkerAuthFixtures = {
  workerAuth: WorkerAuth;
};

async function createWorkerAuth(browser: Browser, workerIndex: number): Promise<WorkerAuth> {
  const context = await browser.newContext({
    baseURL: requiredEnv(env.baseURL, 'BASE_URL'),
  });

  try {
    const page = await context.newPage();
    await page.goto('/');

    const passwordPage = new PasswordPage(page);
    if (await passwordPage.isPasswordLoginLinkVisible()) {
      if (!env.sitePassword) {
        throw new Error(
          'SITE_PASSWORD environment variable is required for password-protected test sites',
        );
      }

      await passwordPage.clickPasswordLoginLink();
      await passwordPage.fillPassword(env.sitePassword);
      await passwordPage.submitPassword();
      await page.waitForURL(/^((?!password).)*$/, { timeout: 10000 });
    }

    const user = testUsers.standard;
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.fillEmail(user.email);
    await loginPage.fillPassword(user.password);
    await loginPage.clickLogin();
    await page.waitForURL(/account|welcome/i);

    return {
      email: user.email,
      workerIndex,
      storageState: await context.storageState(),
    };
  } finally {
    await context.close();
  }
}

export const workerAuthFixture = authFixture.extend<EmptyFixtures, WorkerAuthFixtures>({
  workerAuth: [
    async ({ browser }, use, workerInfo) => {
      // Capture the app's Auth0-backed browser session once for this worker.
      await use(await createWorkerAuth(browser, workerInfo.workerIndex));
    },
    { scope: 'worker' },
  ],
  storageState: async ({ workerAuth }, use) => {
    await use(workerAuth.storageState);
  },
});
