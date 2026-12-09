import 'dotenv/config';
import { Buffer } from 'node:buffer';
import { spawn } from 'node:child_process';
import { console } from 'node:console';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { basename, extname, resolve } from 'node:path';
import { process } from 'node:process';
import { browserStackDevicePool } from '../mobile/browserstack-device-pool.mjs';
import { getFirstAvailableDevice } from './browserstack-device-selection.mjs';

function requiredEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

async function uploadApp(appPath, username, accessKey) {
  const file = await readFile(appPath);
  const form = new globalThis.FormData();
  form.append('file', new globalThis.Blob([file]), basename(appPath));

  const response = await globalThis.fetch(
    'https://api-cloud.browserstack.com/app-automate/upload',
    {
      method: 'POST',
      headers: {
        authorization: `Basic ${Buffer.from(`${username}:${accessKey}`).toString('base64')}`,
      },
      body: form,
      signal: globalThis.AbortSignal.timeout(120_000),
    },
  );
  if (!response.ok) {
    throw new Error(`BrowserStack app upload failed with HTTP ${response.status}`);
  }

  const result = await response.json();
  if (typeof result.app_url !== 'string' || !result.app_url.startsWith('bs://')) {
    throw new Error('BrowserStack app upload returned no valid app_url');
  }
  return result.app_url;
}

function runWdio(environment) {
  const executable = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  return new Promise((resolvePromise, rejectPromise) => {
    const child = spawn(executable, ['wdio', 'run', './mobile/wdio.conf.ts'], {
      env: environment,
      stdio: 'inherit',
    });

    child.once('error', rejectPromise);
    child.once('exit', (code, signal) => {
      if (code === 0) {
        resolvePromise();
      } else {
        rejectPromise(
          new Error(
            signal
              ? `WebdriverIO exited after signal ${signal}`
              : `WebdriverIO exited with code ${code}`,
          ),
        );
      }
    });
  });
}

async function main() {
  const platform = process.argv[2];
  if (platform !== 'android' && platform !== 'ios') {
    throw new Error('Usage: node scripts/run-browserstack.mjs <android|ios>');
  }

  const appPath = resolve(requiredEnv('BROWSERSTACK_APP_PATH'));
  const expectedExtension = platform === 'android' ? '.apk' : '.ipa';
  if (!existsSync(appPath) || extname(appPath).toLowerCase() !== expectedExtension) {
    throw new Error(`BROWSERSTACK_APP_PATH must point to an existing ${expectedExtension} file`);
  }

  const username = requiredEnv('BROWSERSTACK_USERNAME');
  const accessKey = requiredEnv('BROWSERSTACK_ACCESS_KEY');
  const device = await getFirstAvailableDevice(
    platform,
    browserStackDevicePool[platform],
    username,
    accessKey,
  );
  console.log(`Selected BrowserStack ${platform} device: ${device.device} / ${device.osVersion}`);

  const appId = await uploadApp(appPath, username, accessKey);
  console.log('Uploaded the app to BrowserStack');
  process.stdout.write(`::add-mask::${appId}\n`);

  await runWdio({
    ...process.env,
    MOBILE_PLATFORM: platform,
    MOBILE_PROVIDER: 'browserstack',
    MOBILE_DEVICE_NAME: device.device,
    MOBILE_PLATFORM_VERSION: device.osVersion,
    BROWSERSTACK_APP_ID: appId,
  });
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : 'BrowserStack test run failed');
  process.exitCode = 1;
});
