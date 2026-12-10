import 'dotenv/config';

type MobilePlatform = 'android' | 'ios';

function parseMobilePlatform(value: string | undefined): MobilePlatform | undefined {
  if (!value) {
    return undefined;
  }

  if (value === 'android' || value === 'ios') {
    return value;
  }

  throw new Error('MOBILE_PLATFORM must be set to "android" or "ios"');
}

function optionalString(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value || undefined;
}

function optionalUrl(name: string): string | undefined {
  const value = optionalString(name);
  if (!value) {
    return undefined;
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${name} must be a valid absolute URL`);
  }

  const isLoopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && isLoopback)) {
    throw new Error(`${name} must use https, except for http loopback URLs`);
  }

  if (url.username || url.password) {
    throw new Error(`${name} must not include embedded credentials`);
  }

  return value;
}

function parseAppiumPort(value: string | undefined): number {
  if (!value) {
    return 4723;
  }

  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('APPIUM_PORT must be an integer between 1 and 65535');
  }

  return port;
}

const appiumPortValue = optionalString('APPIUM_PORT');

export const env = Object.freeze({
  baseURL: optionalUrl('BASE_URL'),
  apiBaseURL: optionalUrl('API_BASE_URL'),
  apiToken: optionalString('API_TOKEN'),
  giftCardApiPath: optionalString('GIFT_CARD_API_PATH'),
  auth0IssuerURL: optionalUrl('AUTH0_ISSUER_URL'),
  auth0Audience: optionalString('AUTH0_AUDIENCE'),
  auth0ClientId: optionalString('AUTH0_CLIENT_ID'),
  auth0ClientSecret: optionalString('AUTH0_CLIENT_SECRET'),
  testRunId: optionalString('TEST_RUN_ID'),
  workerCartSeedPath: optionalString('WORKER_CART_SEED_PATH'),
  workerCartProductId: optionalString('WORKER_CART_PRODUCT_ID'),
  workerCartProductName: optionalString('WORKER_CART_PRODUCT_NAME'),
  ci: ['true', '1'].includes(process.env.CI?.trim().toLowerCase() ?? ''),
  sitePassword: optionalString('SITE_PASSWORD'),
  testEmail: optionalString('TEST_EMAIL'),
  testPassword: optionalString('TEST_PASSWORD'),
  testCardNumber: optionalString('TEST_CARD_NUMBER'),
  testCardExpiry: optionalString('TEST_CARD_EXPIRY'),
  testCardCvv: optionalString('TEST_CARD_CVV'),
  testCardName: optionalString('TEST_CARD_NAME'),
  testMastercardNumber: optionalString('TEST_MASTERCARD_NUMBER'),
  testGiftCardCode: optionalString('TEST_GIFT_CARD_CODE'),
  mobilePlatform: parseMobilePlatform(optionalString('MOBILE_PLATFORM')),
  mobileAppPath: optionalString('MOBILE_APP_PATH'),
  mobileDeviceName: optionalString('MOBILE_DEVICE_NAME'),
  mobileDeviceUdid: optionalString('MOBILE_DEVICE_UDID'),
  mobilePlatformVersion: optionalString('MOBILE_PLATFORM_VERSION'),
  appiumHost: optionalString('APPIUM_HOST') ?? '127.0.0.1',
  appiumPort: parseAppiumPort(appiumPortValue),
});

export function requiredEnv(value: string | undefined, name: string): string {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}
