/**
 * Registered Customer Purchase - E2E Smoke Test
 *
 * Journey: Login → PLP → PDP → Size Guide → Store Availability → Add to Bag → Checkout → Payment → Thank You → Order Details
 */

import { type Page } from '@playwright/test';
import { test, expect } from '../../fixtures';
import { testUsers } from '../../test-data/users';
import { testCards } from '../../test-data/payment-cards';
import { catalogScenarios } from '../../test-data/catalog';
import { ProductListPage } from '../../pages/product-list-page';
import { ProductDescriptionPage } from '../../pages/product-description-page';
import { StoreLocatorPage } from '../../pages/store-locator-page';
import { BagPage } from '../../pages/bag-page';
import { CheckoutPage } from '../../pages/checkout-page';
import { OrderConfirmationPage } from '../../pages/order-confirmation-page';

test.describe('Registered Customer Purchase', () => {
  test(
    'complete purchase flow as logged in customer',
    {
      tag: ['@smoke', '@registered-customer-purchase'],
    },
    async ({ page, loggedIn }: { page: Page; loggedIn: boolean }) => {
      expect(loggedIn).toBe(true);

      const user = testUsers.standard;
      const card = testCards.visa;
      const scenario = catalogScenarios.shoes;
      const productList = new ProductListPage(page);
      const productDescription = new ProductDescriptionPage(page);
      const storeLocator = new StoreLocatorPage(page);
      const bag = new BagPage(page);
      const checkout = new CheckoutPage(page);
      const confirmation = new OrderConfirmationPage(page);

      await productList.open('/men');
      await productList.clickProduct(scenario.productName);

      await productDescription.clickSizeGuide();
      await productDescription.clickStoreAvailability();
      await storeLocator.fillLocation(scenario.postcode);
      await storeLocator.clickSearch();
      await storeLocator.selectStore(scenario.storeName);
      await productDescription.selectSize(scenario.size);
      await productDescription.clickAddToBag();

      await bag.open();
      await bag.clickCheckout();

      await checkout.fillEmail(user.email);
      await checkout.fillFirstName(user.firstName);
      await checkout.fillLastName(user.lastName);
      await checkout.fillAddress(user.address.line1);
      await checkout.fillCity(user.address.city);
      await checkout.selectState(user.address.state);
      await checkout.fillPostcode(user.address.postcode);
      await checkout.fillPhone(user.phone);
      await checkout.selectDeliveryOption(scenario.deliveryOption);
      await checkout.fillCardNumber(card.number);
      await checkout.fillCardName(card.name);
      await checkout.fillExpiry(card.expiry);
      await checkout.fillCVV(card.cvv);
      await checkout.clickPlaceOrder();

      await expect(page).toHaveURL(/thank|confirmation|success|order/i);
      await confirmation.clickViewOrder();
      await expect(page).toHaveURL(/account|order/i);
    },
  );
});
