import { expect } from '@wdio/globals';
import { env, requiredEnv } from '../../shared/config/env';
import { AccountScreen } from '../screens/account-screen';
import { HomeScreen } from '../screens/home-screen';
import { LoginScreen } from '../screens/login-screen';

describe('Homepage', () => {
  beforeEach(async () => {
    const email = requiredEnv(env.testEmail, 'TEST_EMAIL');
    const password = requiredEnv(env.testPassword, 'TEST_PASSWORD');
    const accountScreen = new AccountScreen();
    const loginScreen = new LoginScreen();

    if (!(await loginScreen.isLoginScreenDisplayed())) {
      await accountScreen.clickAccountTab();
      await accountScreen.clickLogoutButton();
      await accountScreen.clickSignInButton();
    }

    await loginScreen.fillEmailField(email);
    await loginScreen.fillPasswordField(password);
    await loginScreen.clickLoginButton();
  });

  it('homepage is displayed after login', async () => {
    const homeScreen = new HomeScreen();
    await homeScreen.waitForHomeScreenDisplayed();

    const pageSource = await homeScreen.getPageSource();

    expect(pageSource.trim()).not.toBe('');
  });
});
