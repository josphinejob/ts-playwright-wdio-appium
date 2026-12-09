import { browser } from '@wdio/globals';
import { BaseScreen } from './base-screen';

export class SplashScreen extends BaseScreen {
  // TODO: Replace with the verified splash-screen accessibility ID.
  private get splashScreenMarker() {
    return browser.$('~TODO_REPLACE_WITH_SPLASH_SCREEN_ACCESSIBILITY_ID');
  }

  async waitForSplashToDisappear(): Promise<void> {
    await this.splashScreenMarker.waitForDisplayed({
      timeout: 10_000,
      reverse: true,
    });
  }
}
