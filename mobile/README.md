# Native Mobile Tests

Native mobile tests use WebdriverIO 10.2.0's Mocha runner with Appium 3.9.1.
This is separate from the Playwright mobile browser projects, which emulate
mobile viewports but do not automate native apps.

The pinned Appium 3-compatible drivers are UiAutomator2 8.7.3 and XCUITest
12.22.8.

## Local setup

- Install the Android SDK and configure an emulator or connected Android device
  for Android tests.
- Install Xcode and its command-line tools on macOS for iOS simulator or device
  tests.
- Install the pinned Appium driver once on each machine:

  ```bash
  npm run appium:driver:android
  npm run appium:driver:ios
  ```

  These scripts install UiAutomator2 8.7.3 and XCUITest 12.22.8, respectively.
  Run the iOS driver setup on macOS.

- Set `MOBILE_APP_PATH` and `MOBILE_DEVICE_NAME` in `.env`. The app path must
  point to a local app build; do not commit app binaries. `MOBILE_DEVICE_UDID`
  and `MOBILE_PLATFORM_VERSION` are optional.
- Shared environment values are parsed in `config/env.ts`; keep platform
  settings in `.env` and secrets out of source control.

## Running

```bash
npm run test:mobile:android
npm run test:mobile:ios
```

The iOS command requires macOS. The configuration starts a local Appium 3.9.1 server
and fails early when the platform, app build, device name, or port is invalid.
The scaffold intentionally does not include app-specific screens or tests:
add them after the application and its expected journeys are known.

## Structure and conventions

- `screens/` — screen objects with private locators and one method per user
  action. Keep platform-specific selectors inside screens and split screen
  implementations only where platform behavior differs.
- `tests/` — Mocha specs with each action and assertion visible in the test.
- `android/` and `ios/` — platform-specific configuration or notes when needed;
  never store app builds, credentials, or device secrets here.

Keep WDIO/Appium objects out of Playwright pages and fixtures. Add a shared
`core/` utility only when both frameworks demonstrably need it.

## Allure

Both runners append raw results to `allure-results/` with distinct parent-suite
labels. For a combined report, clean the raw results once, run each desired
suite without cleaning between them, then generate one report:

```bash
npm run allure:clean
npm test
npm run test:mobile:android
npm run allure:report
npm run allure:open
```

Allure Report 3 is included as a local package and does not require Java. The
Playwright HTML report remains available through `npm run report`.
