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

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} environment variable is required`);
  }
  return value;
}

export const testGiftCards = {
  get valid(): GiftCardCode {
    return {
      code: requiredEnv('TEST_GIFT_CARD_CODE'),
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
