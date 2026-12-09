import { browser } from '@wdio/globals';
import { BaseScreen } from './base-screen';

export class AccountScreen extends BaseScreen {
  // TODO: Replace these with verified app accessibility IDs.
  private get accountTab() {
    return browser.$('~TODO_REPLACE_WITH_ACCOUNT_TAB_ACCESSIBILITY_ID');
  }

  private get logoutButton() {
    return browser.$('~TODO_REPLACE_WITH_LOGOUT_BUTTON_ACCESSIBILITY_ID');
  }

  private get signInButton() {
    return browser.$('~TODO_REPLACE_WITH_SIGN_IN_BUTTON_ACCESSIBILITY_ID');
  }

  async clickAccountTab(): Promise<void> {
    await this.accountTab.click();
  }

  async clickLogoutButton(): Promise<void> {
    await this.logoutButton.click();
  }

  async clickSignInButton(): Promise<void> {
    await this.signInButton.click();
  }
}
