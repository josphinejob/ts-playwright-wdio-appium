/**
 * Physical Gift Card Purchase - E2E Smoke Test (AU Only)
 *
 * Journey: Open Physical Gift Card PDP → Add to Bag → Checkout → Payment → Thank You
 */

import { type Page } from '@playwright/test';
import { test, expect } from '../../fixtures';
import { testUsers } from '../../test-data/users';
import { testCards } from '../../test-data/payment-cards';
import { GiftCardPage } from '../../pages/gift-card-page';
import { BagPage } from '../../pages/bag-page';
import { CheckoutPage } from '../../pages/checkout-page';

test.describe('Physical Gift Card Purchase', () => {
  test(
    'purchase physical gift card as guest',
    {
      tag: ['@smoke', '@physical-gift-card-purchase'],
    },
    async ({ page }: { page: Page }) => {
      const giftCard = new GiftCardPage(page);
      const bag = new BagPage(page);
      const checkout = new CheckoutPage(page);
      const user = testUsers.standard;
      const card = testCards.visa;

      await giftCard.openPhysical();
      await giftCard.clickAddToBag();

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
      await checkout.fillCardNumber(card.number);
      await checkout.fillCardName(card.name);
      await checkout.fillExpiry(card.expiry);
      await checkout.fillCVV(card.cvv);
      await checkout.clickPlaceOrder();

      await expect(page).toHaveURL(/thank|confirmation|success|order/i);
    },
  );
});
