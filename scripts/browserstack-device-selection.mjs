import { Buffer } from 'node:buffer';

const apiBaseUrl = 'https://api-cloud.browserstack.com/app-automate';

function assertDevicePool(platform, pool) {
  if (!Array.isArray(pool) || pool.length === 0) {
    throw new Error(
      `No BrowserStack ${platform} device pool is configured in mobile/browserstack-device-pool.mjs`,
    );
  }

  for (const candidate of pool) {
    if (
      typeof candidate.device !== 'string' ||
      candidate.device.length === 0 ||
      typeof candidate.osVersion !== 'string' ||
      candidate.osVersion.length === 0
    ) {
      throw new Error(
        `Each BrowserStack ${platform} pool entry must contain a device name and osVersion`,
      );
    }
  }
}

export function selectFirstAvailableDevice(platform, pool, supportedDevices, usageByDevice) {
  assertDevicePool(platform, pool);

  for (const candidate of pool) {
    const supported = supportedDevices.some(
      (device) =>
        device.os === platform &&
        device.device === candidate.device &&
        device.os_version === candidate.osVersion &&
        device.realMobile === true,
    );

    if (!supported) {
      continue;
    }

    const usage = usageByDevice.find(
      (device) =>
        device.os === platform &&
        device.device === candidate.device &&
        device.os_version === candidate.osVersion,
    );

    if (!usage) {
      continue;
    }

    const currentUsage = Number(usage.group_usage);
    const deviceLimit = Number(usage.device_limit);
    if (
      Number.isFinite(currentUsage) &&
      Number.isFinite(deviceLimit) &&
      currentUsage >= 0 &&
      deviceLimit > 0 &&
      currentUsage < deviceLimit
    ) {
      return candidate;
    }
  }

  throw new Error(`No available BrowserStack ${platform} device was found in the configured pool`);
}

export async function getFirstAvailableDevice(platform, pool, username, accessKey) {
  assertDevicePool(platform, pool);
  if (!username || !accessKey) {
    throw new Error('BROWSERSTACK_USERNAME and BROWSERSTACK_ACCESS_KEY are required');
  }

  const authorization = `Basic ${Buffer.from(`${username}:${accessKey}`).toString('base64')}`;
  const requestOptions = {
    headers: { authorization },
    signal: globalThis.AbortSignal.timeout(30_000),
  };
  const [supportedResponse, usageResponse] = await Promise.all([
    globalThis.fetch(`${apiBaseUrl}/devices.json`, requestOptions),
    globalThis.fetch(`${apiBaseUrl}/device_tier_limits.json`, requestOptions),
  ]);

  if (!supportedResponse.ok) {
    throw new Error(
      `BrowserStack device inventory request failed with HTTP ${supportedResponse.status}`,
    );
  }
  if (!usageResponse.ok) {
    throw new Error(`BrowserStack device usage request failed with HTTP ${usageResponse.status}`);
  }

  const [supportedDevices, usageByDevice] = await Promise.all([
    supportedResponse.json(),
    usageResponse.json(),
  ]);
  if (!Array.isArray(supportedDevices) || !Array.isArray(usageByDevice)) {
    throw new Error('BrowserStack returned an invalid device inventory or usage response');
  }

  return selectFirstAvailableDevice(platform, pool, supportedDevices, usageByDevice);
}
