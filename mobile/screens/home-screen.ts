import { browser } from '@wdio/globals';
import { BaseScreen } from './base-screen';

export class HomeScreen extends BaseScreen {
  // TODO: Replace with the verified home-screen accessibility ID.
  private get homeScreenMarker() {
    return browser.$('~TODO_REPLACE_WITH_HOME_SCREEN_ACCESSIBILITY_ID');
  }

  async waitForHomeScreenDisplayed(): Promise<void> {
    await this.homeScreenMarker.waitForDisplayed({ timeout: 15_000 });
  }
}
