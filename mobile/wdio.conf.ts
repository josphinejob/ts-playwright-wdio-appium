import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { dismissSystemPermissionAlerts } from './helpers/system-alerts';
import { SplashScreen } from './screens/splash-screen';
import { env, requiredEnv } from '../shared/config/env';

const platform = env.mobilePlatform;
if (!platform) {
  throw new Error('MOBILE_PLATFORM must be set to "android" or "ios" before running mobile tests');
}

const provider = process.env.MOBILE_PROVIDER ?? 'local';
if (provider !== 'local' && provider !== 'browserstack') {
  throw new Error('MOBILE_PROVIDER must be set to "local" or "browserstack"');
}

const isBrowserStack = provider === 'browserstack';
const appPath = !isBrowserStack && env.mobileAppPath ? resolve(env.mobileAppPath) : undefined;
if (appPath && !existsSync(appPath)) {
  throw new Error(`MOBILE_APP_PATH does not exist: ${appPath}`);
}

if (platform === 'ios' && !isBrowserStack && process.platform !== 'darwin') {
  throw new Error('iOS tests require macOS with Xcode installed');
}

function booleanEnv(name: string, defaultValue: boolean): boolean {
  const value = process.env[name]?.trim().toLowerCase();
  if (!value) {
    return defaultValue;
  }
  if (value === 'true') {
    return true;
  }
  if (value === 'false') {
    return false;
  }
  throw new Error(`${name} must be "true" or "false"`);
}

function integerEnv(name: string, defaultValue: number, min: number, max: number): number {
  const value = process.env[name]?.trim();
  if (!value) {
    return defaultValue;
  }
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
    throw new Error(`${name} must be an integer between ${min} and ${max}`);
  }
  return parsed;
}

function hasEnvValue(name: string): boolean {
  return Boolean(process.env[name]?.trim());
}

const noReset = booleanEnv('MOBILE_NO_RESET', false);
const fullReset = booleanEnv('MOBILE_FULL_RESET', false);
if (noReset && fullReset) {
  throw new Error('MOBILE_NO_RESET and MOBILE_FULL_RESET cannot both be true');
}

const appPackage = process.env.MOBILE_APP_PACKAGE?.trim();
const appActivity = process.env.MOBILE_APP_ACTIVITY?.trim();
const bundleId = process.env.MOBILE_BUNDLE_ID?.trim();
if (!isBrowserStack) {
  if (appPath && (appPackage || appActivity || bundleId)) {
    throw new Error('Set either MOBILE_APP_PATH or installed-app identifiers, not both');
  }
  if (platform === 'android' && !appPath && (!appPackage || !appActivity)) {
    throw new Error(
      'Set MOBILE_APP_PATH or both MOBILE_APP_PACKAGE and MOBILE_APP_ACTIVITY for Android',
    );
  }
  if (platform === 'ios' && !appPath && !bundleId) {
    throw new Error('Set MOBILE_APP_PATH or MOBILE_BUNDLE_ID for iOS');
  }
  if (platform === 'ios' && (appPackage || appActivity)) {
    throw new Error('MOBILE_APP_PACKAGE and MOBILE_APP_ACTIVITY are Android-only');
  }
  if (platform === 'android' && bundleId) {
    throw new Error('MOBILE_BUNDLE_ID is iOS-only');
  }
  if (fullReset && !appPath) {
    throw new Error('MOBILE_FULL_RESET requires MOBILE_APP_PATH so Appium can reinstall the app');
  }
}

const xcodeOrgId = process.env.MOBILE_XCODE_ORG_ID?.trim();
const xcodeSigningId = process.env.MOBILE_XCODE_SIGNING_ID?.trim();
if (Boolean(xcodeOrgId) !== Boolean(xcodeSigningId)) {
  throw new Error('Set both MOBILE_XCODE_ORG_ID and MOBILE_XCODE_SIGNING_ID for iOS signing');
}
if (
  platform === 'ios' &&
  !isBrowserStack &&
  booleanEnv('MOBILE_IOS_REAL_DEVICE', false) &&
  (!xcodeOrgId || !xcodeSigningId)
) {
  throw new Error(
    'MOBILE_IOS_REAL_DEVICE requires MOBILE_XCODE_ORG_ID and MOBILE_XCODE_SIGNING_ID',
  );
}

const appiumHost = env.appiumHost;
const appiumPort = env.appiumPort;
if (platform === 'ios' && hasEnvValue('MOBILE_SYSTEM_PORT')) {
  throw new Error('MOBILE_SYSTEM_PORT is Android-only');
}
if (
  platform === 'android' &&
  (hasEnvValue('MOBILE_WDA_LOCAL_PORT') || hasEnvValue('MOBILE_MJPEG_SERVER_PORT'))
) {
  throw new Error('MOBILE_WDA_LOCAL_PORT and MOBILE_MJPEG_SERVER_PORT are iOS-only');
}
const systemPort =
  !isBrowserStack && hasEnvValue('MOBILE_SYSTEM_PORT')
    ? integerEnv('MOBILE_SYSTEM_PORT', 8200, 1, 65535)
    : undefined;
const wdaLocalPort =
  !isBrowserStack && hasEnvValue('MOBILE_WDA_LOCAL_PORT')
    ? integerEnv('MOBILE_WDA_LOCAL_PORT', 8100, 1, 65535)
    : undefined;
const mjpegServerPort =
  !isBrowserStack && hasEnvValue('MOBILE_MJPEG_SERVER_PORT')
    ? integerEnv('MOBILE_MJPEG_SERVER_PORT', 9100, 1, 65535)
    : undefined;
const localPorts: ReadonlyArray<readonly [string, number]> = [
  ['APPIUM_PORT', appiumPort],
  ...(systemPort ? [['MOBILE_SYSTEM_PORT', systemPort] as const] : []),
  ...(wdaLocalPort ? [['MOBILE_WDA_LOCAL_PORT', wdaLocalPort] as const] : []),
  ...(mjpegServerPort ? [['MOBILE_MJPEG_SERVER_PORT', mjpegServerPort] as const] : []),
];
const seenPorts = new Set<number>();
for (const [name, port] of localPorts) {
  if (seenPorts.has(port)) {
    throw new Error(`${name} must use a unique port for this local Appium run`);
  }
  seenPorts.add(port);
}

const appiumTimeouts = {
  'appium:newCommandTimeout': integerEnv('MOBILE_NEW_COMMAND_TIMEOUT', 180, 1, 3600),
};

const platformCapability = {
  platformName: platform === 'android' ? 'Android' : 'iOS',
  'appium:automationName': platform === 'android' ? 'UiAutomator2' : 'XCUITest',
  'appium:noReset': noReset,
  'appium:fullReset': fullReset,
  ...appiumTimeouts,
};

const platformSpecificCapabilities =
  platform === 'android'
    ? {
        'appium:autoGrantPermissions': booleanEnv('MOBILE_AUTO_GRANT_PERMISSIONS', true),
        ...(!isBrowserStack
          ? {
              'appium:skipUnlock': booleanEnv('MOBILE_SKIP_UNLOCK', true),
              'appium:adbExecTimeout': integerEnv('MOBILE_ADB_EXEC_TIMEOUT', 120_000, 1, 600_000),
              'appium:clearSystemFiles': booleanEnv('MOBILE_CLEAR_SYSTEM_FILES', true),
              ...(systemPort ? { 'appium:systemPort': systemPort } : {}),
            }
          : {}),
      }
    : {
        'appium:autoAcceptAlerts': false,
        ...(!isBrowserStack
          ? {
              'appium:useNewWDA': booleanEnv('MOBILE_USE_NEW_WDA', false),
              'appium:simulatorStartupTimeout': integerEnv(
                'MOBILE_SIMULATOR_STARTUP_TIMEOUT',
                120_000,
                1,
                600_000,
              ),
              ...(xcodeOrgId ? { 'appium:xcodeOrgId': xcodeOrgId } : {}),
              ...(xcodeSigningId ? { 'appium:xcodeSigningId': xcodeSigningId } : {}),
              ...(wdaLocalPort ? { 'appium:wdaLocalPort': wdaLocalPort } : {}),
              ...(mjpegServerPort ? { 'appium:mjpegServerPort': mjpegServerPort } : {}),
            }
          : {}),
      };

const capability = isBrowserStack
  ? {
      ...platformCapability,
      ...platformSpecificCapabilities,
      'appium:deviceName': requiredEnv(process.env.MOBILE_DEVICE_NAME, 'MOBILE_DEVICE_NAME'),
      'appium:platformVersion': requiredEnv(
        process.env.MOBILE_PLATFORM_VERSION,
        'MOBILE_PLATFORM_VERSION',
      ),
      'appium:app': requiredEnv(process.env.BROWSERSTACK_APP_ID, 'BROWSERSTACK_APP_ID'),
      'bstack:options': {
        userName: requiredEnv(process.env.BROWSERSTACK_USERNAME, 'BROWSERSTACK_USERNAME'),
        accessKey: requiredEnv(process.env.BROWSERSTACK_ACCESS_KEY, 'BROWSERSTACK_ACCESS_KEY'),
        projectName: 'Unified Test Automation',
        buildName: process.env.BROWSERSTACK_BUILD_NAME ?? `Mobile ${platform}`,
        sessionName: `${platform} native tests`,
      },
    }
  : {
      ...platformCapability,
      ...platformSpecificCapabilities,
      'appium:deviceName': requiredEnv(env.mobileDeviceName, 'MOBILE_DEVICE_NAME'),
      ...(appPath ? { 'appium:app': appPath } : {}),
      ...(platform === 'android' && appPackage && appActivity
        ? { 'appium:appPackage': appPackage, 'appium:appActivity': appActivity }
        : {}),
      ...(platform === 'ios' && bundleId ? { 'appium:bundleId': bundleId } : {}),
      ...(env.mobileDeviceUdid ? { 'appium:udid': env.mobileDeviceUdid } : {}),
      ...(env.mobilePlatformVersion ? { 'appium:platformVersion': env.mobilePlatformVersion } : {}),
    };

process.env.ALLURE_LABEL_parentSuite = 'Mobile';

const config: WebdriverIO.Config = {
  runner: 'local',
  specs: ['./mobile/tests/**/*.spec.ts'],
  maxInstances: 1,
  capabilities: [capability],
  logLevel: 'info',
  connectionRetryCount: 2,
  connectionRetryTimeout: 120_000,
  waitforTimeout: 3_000,
  bail: env.ci ? 1 : 0,
  hostname: isBrowserStack ? 'hub-cloud.browserstack.com' : appiumHost,
  port: isBrowserStack ? 443 : appiumPort,
  ...(isBrowserStack ? { protocol: 'https', path: '/wd/hub' } : {}),
  services: isBrowserStack
    ? []
    : [
        [
          'appium',
          {
            command: 'appium',
            args: { address: appiumHost, port: appiumPort },
          },
        ],
      ],
  framework: 'mocha',
  reporters: ['spec', ['allure', { outputDir: 'allure-results' }]],
  mochaOpts: {
    timeout: 60_000,
  },
  before: async () => {
    await dismissSystemPermissionAlerts(platform);
    await new SplashScreen().waitForSplashToDisappear();
  },
};

export default config;
