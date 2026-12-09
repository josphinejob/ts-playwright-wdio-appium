import { env, requiredEnv } from '../../shared/config/env';

export interface PaymentCard {
  number: string;
  expiry: string;
  cvv: string;
  name: string;
}

export const testCards = {
  get visa(): PaymentCard {
    return {
      number: requiredEnv(env.testCardNumber, 'TEST_CARD_NUMBER'),
      expiry: requiredEnv(env.testCardExpiry, 'TEST_CARD_EXPIRY'),
      cvv: requiredEnv(env.testCardCvv, 'TEST_CARD_CVV'),
      name: requiredEnv(env.testCardName, 'TEST_CARD_NAME'),
    };
  },
  get mastercard(): PaymentCard {
    return {
      number: requiredEnv(env.testMastercardNumber, 'TEST_MASTERCARD_NUMBER'),
      expiry: requiredEnv(env.testCardExpiry, 'TEST_CARD_EXPIRY'),
      cvv: requiredEnv(env.testCardCvv, 'TEST_CARD_CVV'),
      name: requiredEnv(env.testCardName, 'TEST_CARD_NAME'),
    };
  },
} as const satisfies Record<string, PaymentCard>;
