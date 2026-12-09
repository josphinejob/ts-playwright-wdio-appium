import { browser } from '@wdio/globals';
import { BaseScreen } from './base-screen';

export class LoginScreen extends BaseScreen {
  // TODO: Replace these with verified app accessibility IDs.
  private get emailField() {
    return browser.$('~TODO_REPLACE_WITH_EMAIL_FIELD_ACCESSIBILITY_ID');
  }

  private get passwordField() {
    return browser.$('~TODO_REPLACE_WITH_PASSWORD_FIELD_ACCESSIBILITY_ID');
  }

  private get loginButton() {
    return browser.$('~TODO_REPLACE_WITH_LOGIN_BUTTON_ACCESSIBILITY_ID');
  }

  async isLoginScreenDisplayed(): Promise<boolean> {
    const loginButton = this.loginButton;
    return (await loginButton.isExisting()) && (await loginButton.isDisplayed());
  }

  async fillEmailField(email: string): Promise<void> {
    await this.emailField.setValue(email);
  }

  async fillPasswordField(password: string): Promise<void> {
    await this.passwordField.setValue(password);
  }

  async clickLoginButton(): Promise<void> {
    await this.loginButton.click();
  }
}
