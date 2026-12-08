import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { env, requiredEnv } from '../config/env';

const platform = env.mobilePlatform;
if (!platform) {
  throw new Error('MOBILE_PLATFORM must be set to "android" or "ios" before running mobile tests');
}

const appPath = resolve(requiredEnv(env.mobileAppPath, 'MOBILE_APP_PATH'));
if (!existsSync(appPath)) {
  throw new Error(`MOBILE_APP_PATH does not exist: ${appPath}`);
}

if (platform === 'ios' && process.platform !== 'darwin') {
  throw new Error('iOS tests require macOS with Xcode installed');
}

const appiumHost = env.appiumHost;
const appiumPort = env.appiumPort;

const capability = {
  platformName: platform === 'android' ? 'Android' : 'iOS',
  'appium:automationName': platform === 'android' ? 'UiAutomator2' : 'XCUITest',
  'appium:deviceName': requiredEnv(env.mobileDeviceName, 'MOBILE_DEVICE_NAME'),
  'appium:app': appPath,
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
  hostname: appiumHost,
  port: appiumPort,
  services: [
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
};

export default config;
