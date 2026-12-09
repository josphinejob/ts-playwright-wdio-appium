import { browser } from '@wdio/globals';
import { SystemAlertScreen } from '../screens/system-alert-screen';

type MobilePlatform = 'android' | 'ios';

export async function dismissSystemPermissionAlerts(platform: MobilePlatform): Promise<void> {
  const systemAlertScreen = new SystemAlertScreen(platform);

  for (let attempt = 0; attempt < 5; attempt++) {
    await systemAlertScreen.handleVisiblePermissionAlert();
    await browser.pause(500);
  }

  if (platform === 'ios' && (await systemAlertScreen.getAlertText()) !== undefined) {
    throw new Error('System permission alerts remain after five handling attempts');
  }
}
