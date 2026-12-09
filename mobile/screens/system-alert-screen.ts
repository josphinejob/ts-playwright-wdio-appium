import { browser } from '@wdio/globals';

type MobilePlatform = 'android' | 'ios';

const permissionAlertTerms = [
  'permission',
  'location',
  'notification',
  'camera',
  'microphone',
  'contacts',
  'photo',
  'calendar',
  'bluetooth',
  'local network',
];

type NativeElement = ReturnType<typeof browser.$>;

export class SystemAlertScreen {
  constructor(private readonly platform: MobilePlatform) {}

  private get permissionAllowButtons(): NativeElement[] {
    const selectors =
      this.platform === 'android'
        ? [
            'android=new UiSelector().text("Allow")',
            'android=new UiSelector().text("While using the app")',
            'android=new UiSelector().text("Allow only while using the app")',
            'android=new UiSelector().text("Only this time")',
          ]
        : ['~Allow', '~Allow Once', '~Allow While Using App', '~Allow While Using the App'];

    return selectors.map((selector) => browser.$(selector));
  }

  private get permissionDenyButtons(): NativeElement[] {
    const selectors =
      this.platform === 'android'
        ? [
            'android=new UiSelector().text("Deny")',
            'android=new UiSelector().text("Don\'t allow")',
            'android=new UiSelector().text("Don’t allow")',
          ]
        : [];

    return selectors.map((selector) => browser.$(selector));
  }

  async getAlertText(): Promise<string | undefined> {
    try {
      return await browser.getAlertText();
    } catch (error) {
      if (
        error instanceof Error &&
        /no such alert|no alert (?:is )?open|modal dialog.*not open/i.test(error.message)
      ) {
        return undefined;
      }
      throw error;
    }
  }

  async handleVisiblePermissionAlert(): Promise<boolean> {
    if (this.platform === 'ios') {
      const alertText = await this.getAlertText();
      if (alertText === undefined) {
        return false;
      }

      const normalizedAlertText = alertText.toLowerCase();
      if (!permissionAlertTerms.some((term) => normalizedAlertText.includes(term))) {
        throw new Error('Unrecognized native alert; refusing to choose an alert action');
      }

      if (!(await this.clickFirstVisibleButton(this.permissionAllowButtons))) {
        throw new Error(
          'No approved iOS permission button was found; refusing to accept the alert blindly',
        );
      }
      return true;
    }

    if (await this.clickFirstVisibleButton(this.permissionAllowButtons)) {
      return true;
    }
    if (await this.isAnyButtonVisible(this.permissionDenyButtons)) {
      throw new Error('Android permission alert has no approved allow button');
    }
    return false;
  }

  private async clickFirstVisibleButton(buttons: NativeElement[]): Promise<boolean> {
    for (const button of buttons) {
      if ((await button.isExisting()) && (await button.isDisplayed())) {
        await button.click();
        return true;
      }
    }
    return false;
  }

  private async isAnyButtonVisible(buttons: NativeElement[]): Promise<boolean> {
    for (const button of buttons) {
      if ((await button.isExisting()) && (await button.isDisplayed())) {
        return true;
      }
    }
    return false;
  }
}
