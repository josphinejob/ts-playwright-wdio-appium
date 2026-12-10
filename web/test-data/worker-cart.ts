import { env, requiredEnv } from '../../shared/config/env';

export type WorkerCartSeedPayload = {
  externalId: string;
  customerEmail: string;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
};

export const workerCartData = {
  get seedPath(): string {
    return requiredEnv(env.workerCartSeedPath, 'WORKER_CART_SEED_PATH');
  },

  get productId(): string {
    return requiredEnv(env.workerCartProductId, 'WORKER_CART_PRODUCT_ID');
  },

  get productName(): string {
    return requiredEnv(env.workerCartProductName, 'WORKER_CART_PRODUCT_NAME');
  },

  buildSeedPayload(externalId: string, customerEmail: string): WorkerCartSeedPayload {
    // Replace these illustrative field names with the verified service contract.
    return {
      externalId,
      customerEmail,
      items: [{ productId: this.productId, quantity: 1 }],
    };
  },
};
