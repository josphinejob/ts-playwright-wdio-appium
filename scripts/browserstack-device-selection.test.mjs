import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { selectFirstAvailableDevice } from './browserstack-device-selection.mjs';

const pool = [
  { device: 'iPhone 16', osVersion: '18' },
  { device: 'iPhone 15', osVersion: '17' },
];

const supportedDevices = [
  { os: 'ios', os_version: '18', device: 'iPhone 16', realMobile: true },
  { os: 'ios', os_version: '17', device: 'iPhone 15', realMobile: true },
];

describe('selectFirstAvailableDevice', () => {
  it('selects the first available matching device in configured pool order', () => {
    const selection = selectFirstAvailableDevice('ios', pool, supportedDevices, [
      { os: 'ios', os_version: '18', device: 'iPhone 16', group_usage: 2, device_limit: 2 },
      { os: 'ios', os_version: '17', device: 'iPhone 15', group_usage: 0, device_limit: 1 },
    ]);

    assert.deepEqual(selection, pool[1]);
  });

  it('does not select unsupported or fully occupied devices', () => {
    assert.throws(
      () =>
        selectFirstAvailableDevice('ios', pool, supportedDevices, [
          { os: 'ios', os_version: '18', device: 'iPhone 16', group_usage: 1, device_limit: 1 },
          { os: 'ios', os_version: '17', device: 'iPhone 15', group_usage: 1, device_limit: 1 },
        ]),
      /No available BrowserStack ios device/,
    );
  });

  it('requires an explicitly configured pool', () => {
    assert.throws(
      () => selectFirstAvailableDevice('android', [], [], []),
      /No BrowserStack android device pool is configured/,
    );
  });
});
