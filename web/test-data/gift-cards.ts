import { env, requiredEnv } from '../../shared/config/env';

export interface GiftCardCode {
  code: string;
  balance: number;
}

export interface DigitalGiftCardRecipient {
  recipientEmail: string;
  recipientName: string;
  senderName: string;
  message: string;
  amount: number;
}

export const testGiftCards = {
  get valid(): GiftCardCode {
    return {
      code: requiredEnv(env.testGiftCardCode, 'TEST_GIFT_CARD_CODE'),
      balance: 100,
    };
  },
} as const satisfies Record<string, GiftCardCode>;

export const digitalGiftCardRecipient = {
  recipientEmail: 'recipient@example.com',
  recipientName: 'John Doe',
  senderName: 'Test',
  message: 'Happy Birthday!',
  amount: 50,
} satisfies DigitalGiftCardRecipient;
