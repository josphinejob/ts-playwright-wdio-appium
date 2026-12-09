import { env, requiredEnv } from '../../shared/config/env';

export interface TestUser {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  address: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postcode: string;
    country: string;
  };
}

export const testUsers = {
  get standard(): TestUser {
    return {
      email: requiredEnv(env.testEmail, 'TEST_EMAIL'),
      password: requiredEnv(env.testPassword, 'TEST_PASSWORD'),
      firstName: 'Test',
      lastName: 'User',
      phone: '0412345678',
      address: {
        line1: '123 Test Street',
        city: 'Sydney',
        state: 'NSW',
        postcode: '2000',
        country: 'AU',
      },
    };
  },
} satisfies Record<string, TestUser>;
