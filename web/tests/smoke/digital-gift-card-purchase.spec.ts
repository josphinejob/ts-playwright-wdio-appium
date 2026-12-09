/**
 * Digital Gift Card Purchase - E2E Smoke Test
 *
 * Journey: Open Digital Gift Card PDP → Enter Recipient Details → Add to Bag → Checkout → Payment → Thank You
 */

import { type Page } from '@playwright/test';
import { test, expect } from '../../fixtures';
import { testUsers } from '../../test-data/users';
import { testCards } from '../../test-data/payment-cards';
import { digitalGiftCardRecipient } from '../../test-data/gift-cards';
import { GiftCardPage } from '../../pages/gift-card-page';
import { BagPage } from '../../pages/bag-page';
import { CheckoutPage } from '../../pages/checkout-page';

test.describe('Digital Gift Card Purchase', () => {
  test(
    'purchase digital gift card as guest',
    {
      tag: ['@smoke', '@digital-gift-card-purchase'],
    },
    async ({ page }: { page: Page }) => {
      const giftCard = new GiftCardPage(page);
      const bag = new BagPage(page);
      const checkout = new CheckoutPage(page);
      const user = testUsers.standard;
      const card = testCards.visa;

      await giftCard.openDigital();
      await giftCard.fillCustomAmount(digitalGiftCardRecipient.amount.toString());
      await giftCard.fillRecipientEmail(digitalGiftCardRecipient.recipientEmail);
      await giftCard.fillRecipientName(digitalGiftCardRecipient.recipientName);
      await giftCard.fillSenderName(digitalGiftCardRecipient.senderName);
      await giftCard.fillMessage(digitalGiftCardRecipient.message);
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
