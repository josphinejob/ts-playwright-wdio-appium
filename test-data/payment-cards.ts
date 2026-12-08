export interface PaymentCard {
  number: string;
  expiry: string;
  cvv: string;
  name: string;
}

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} environment variable is required`);
  }
  return value;
}

export const testCards = {
  get visa(): PaymentCard {
    return {
      number: requiredEnv('TEST_CARD_NUMBER'),
      expiry: requiredEnv('TEST_CARD_EXPIRY'),
      cvv: requiredEnv('TEST_CARD_CVV'),
      name: requiredEnv('TEST_CARD_NAME'),
    };
  },
  get mastercard(): PaymentCard {
    return {
      number: requiredEnv('TEST_MASTERCARD_NUMBER'),
      expiry: requiredEnv('TEST_CARD_EXPIRY'),
      cvv: requiredEnv('TEST_CARD_CVV'),
      name: requiredEnv('TEST_CARD_NAME'),
    };
  },
} as const satisfies Record<string, PaymentCard>;
