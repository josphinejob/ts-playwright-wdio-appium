import { expect } from '@playwright/test';
import { workerAuth as authTest, workerAuthApi as authApiTest } from '../../fixtures';
import { BagPage } from '../../pages/bag-page';
import { HomePage } from '../../pages/home-page';
import { workerCartData } from '../../test-data/worker-cart';

authTest(
  'opens the homepage with a worker-authenticated user',
  { tag: ['@worker-fixture', '@worker-auth'] },
  async ({ page }) => {
    // workerAuth logs in once per worker; each test page receives a copy of its storage state.
    const homePage = new HomePage(page);

    await homePage.open();

    await expect(page).toHaveTitle(/\S+/);
    // A successful login must remove the sign-in entry point from the homepage.
    await expect.poll(() => homePage.isLoginActionVisible()).toBe(false);
  },
);

const authApiTestWithSeededCart = authApiTest.extend<{
  seededBag: BagPage;
}>({
  seededBag: async ({ page, workerAuth, workerApi }, use) => {
    // The API seed is linked to the logged-in user and uses a worker-unique external ID.
    await workerApi.create(workerCartData.seedPath, 'cart', (id) =>
      workerCartData.buildSeedPayload(id, workerAuth.email),
    );

    const bagPage = new BagPage(page);
    await bagPage.open();
    await use(bagPage);
  },
});

authApiTestWithSeededCart(
  'opens a signed-in user cart containing an API-seeded product',
  { tag: ['@worker-fixture', '@worker-api-cart'] },
  async ({ page, seededBag }) => {
    // seededBag is prepared before this body: the browser is authenticated and the bag is open.
    await expect(page).toHaveURL(/\/bag\/?$/);
    await expect.poll(() => seededBag.getBagItemNames()).toContain(workerCartData.productName);
  },
);
