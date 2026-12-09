/**
 * Gift Card Redemption / Mixed Tender - E2E Smoke Test
 *
 * Journey: Add Product → Checkout → Apply Gift Card → Payment if required → Thank You
 */

import { type Page } from '@playwright/test';
import { test, expect } from '../../fixtures';
import { createApiClient } from '../../../shared/api/api-client';
import { env, requiredEnv } from '../../../shared/config/env';
import { testUsers } from '../../test-data/users';
import { type GiftCardCode, testGiftCards } from '../../test-data/gift-cards';
import { testCards } from '../../test-data/payment-cards';
import { catalogScenarios } from '../../test-data/catalog';
import { ProductListPage } from '../../pages/product-list-page';
import { ProductDescriptionPage } from '../../pages/product-description-page';
import { BagPage } from '../../pages/bag-page';
import { CheckoutPage } from '../../pages/checkout-page';

test.describe('Gift Card Redemption', () => {
  test(
    'apply gift card at checkout with remaining balance',
    {
      tag: ['@smoke', '@gift-card-redemption-mixed-tender'],
    },
    async ({ page }: { page: Page }) => {
      const scenario = catalogScenarios.shoes;
      const user = testUsers.standard;
      const card = testCards.visa;
      const productList = new ProductListPage(page);
      const productDescription = new ProductDescriptionPage(page);
      const bag = new BagPage(page);
      const checkout = new CheckoutPage(page);

      await productList.open('/men');
      await productList.clickProduct(scenario.productName);
      await productDescription.selectSize(scenario.size);
      await productDescription.clickAddToBag();

      await bag.open();
      await bag.clickCheckout();

      await checkout.fillGiftCard(testGiftCards.valid.code);
      await checkout.clickApplyGiftCard();
      await checkout.fillEmail(user.email);
      await checkout.fillFirstName(user.firstName);
      await checkout.fillLastName(user.lastName);
      await checkout.fillAddress(user.address.line1);
      await checkout.fillCity(user.address.city);
      await checkout.selectState(user.address.state);
      await checkout.fillPostcode(user.address.postcode);
      await checkout.fillPhone(user.phone);
      await checkout.fillCardNumber(card.number);
      await checkout.fillCardName(card.name);
      await checkout.fillExpiry(card.expiry);
      await checkout.fillCVV(card.cvv);
      await checkout.clickPlaceOrder();

      await expect(page).toHaveURL(/thank|confirmation|success|order/i);
    },
  );

  test(
    'apply gift card with full coverage - no card payment needed',
    {
      tag: ['@smoke', '@gift-card-redemption-full-coverage'],
    },
    async ({ page }: { page: Page }) => {
      const giftCard = await createApiClient().get<GiftCardCode>(
        requiredEnv(env.giftCardApiPath, 'GIFT_CARD_API_PATH'),
      );
      const scenario = catalogScenarios.socks;
      const user = testUsers.standard;
      const productList = new ProductListPage(page);
      const productDescription = new ProductDescriptionPage(page);
      const bag = new BagPage(page);
      const checkout = new CheckoutPage(page);

      await productList.open('/men');
      await productList.clickProduct(scenario.productName);
      await productDescription.selectSize(scenario.size);
      await productDescription.clickAddToBag();

      await bag.open();
      await bag.clickCheckout();

      await checkout.fillGiftCard(giftCard.code);
      await checkout.clickApplyGiftCard();
      await checkout.fillEmail(user.email);
      await checkout.fillFirstName(user.firstName);
      await checkout.fillLastName(user.lastName);
      await checkout.fillAddress(user.address.line1);
      await checkout.fillCity(user.address.city);
      await checkout.selectState(user.address.state);
      await checkout.fillPostcode(user.address.postcode);
      await checkout.fillPhone(user.phone);
      await checkout.clickPlaceOrder();

      await expect(page).toHaveURL(/thank|confirmation|success|order/i);
    },
  );
});
