# Native Mobile Tests

The application is assumed to be built with React Native and is tested as a native app, not
through Playwright. Native tests use WebdriverIO 10.2.0's Mocha runner with
Appium 3.9.1.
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

- Set `MOBILE_DEVICE_NAME` in `.env`. For a build-driven run, set
  `MOBILE_APP_PATH` to a local app build; do not commit app binaries. To launch
  an app already installed on the device, use Android's `MOBILE_APP_PACKAGE`
  and `MOBILE_APP_ACTIVITY`, or iOS's `MOBILE_BUNDLE_ID`, instead.
  `MOBILE_DEVICE_UDID` and `MOBILE_PLATFORM_VERSION` are optional.
- Shared environment values are parsed in `shared/config/env.ts`; keep platform
  settings in `.env` and secrets out of source control.
- For API-driven test setup, configure `API_BASE_URL` and optionally
  `API_TOKEN`. Native specs can call the shared `createApiClient()` from
  `shared/api/api-client.ts` inside only the tests that need it. See the
  [API setup design](../ARCHITECTURE.md#8-api-data-setup).

## Running

```bash
npm run test:mobile:android
npm run test:mobile:ios
```

The iOS command requires macOS. The configuration starts a local Appium 3.9.1
server and fails early when the platform, app target, device name, reset options,
or port values are invalid.
The homepage smoke spec logs out an existing user when detected, signs in with
`TEST_EMAIL` and `TEST_PASSWORD`, and checks that the home screen appears.
Its accessibility IDs are marked placeholders; replace them with IDs verified
on the Android and iOS app before running the native test.

### Session capabilities and startup

The runner uses UiAutomator2 on Android and XCUITest on iOS. It explicitly
sets `noReset=false` and `fullReset=false` by default. Set
`MOBILE_NO_RESET=true` to preserve app state between sessions, or
`MOBILE_FULL_RESET=true` to uninstall/reinstall from `MOBILE_APP_PATH`; the
two options cannot be enabled together. A full reset needs an app file because
an installed-app identifier alone cannot reinstall the application locally.
BrowserStack sessions use the uploaded app reference.

Android defaults enable `autoGrantPermissions`; local sessions also enable
`skipUnlock` and `clearSystemFiles`, with a 120-second ADB command timeout.
Turn off
`MOBILE_AUTO_GRANT_PERMISSIONS` when a test needs to exercise permission
prompts. Immediately after session creation, the WDIO `before` hook polls for
up to five permission prompts, using native alert text on iOS and exact button
labels on Android. It grants only recognized permission prompts using
explicit positive button labels; it fails on unrecognized iOS alerts or Android
denial-only prompts rather than accepting them blindly. iOS keeps `autoAcceptAlerts=false` so destructive or
unrelated alerts are never accepted indiscriminately. The same hook waits for
the splash accessibility marker to disappear before any test setup. Replace
that marker with the app's verified splash ID. Real-device signing can be configured
with `MOBILE_XCODE_ORG_ID` and `MOBILE_XCODE_SIGNING_ID`; setting
`MOBILE_IOS_REAL_DEVICE=true` requires both for a local session. Local iOS WDA reuse is the default;
set `MOBILE_USE_NEW_WDA=true` only when a stale WDA requires rebuilding it.

WDIO uses a three-second default element wait, retries failed WebDriver
connections twice, and stops after the first failed test in CI. The app's
first-screen wait is explicit and element-based (15 seconds); it does not use a
fixed sleep. `maxInstances` remains one. If separate WDIO processes run in
parallel, assign distinct `MOBILE_SYSTEM_PORT` values for Android, or distinct
`MOBILE_WDA_LOCAL_PORT` and `MOBILE_MJPEG_SERVER_PORT` values for iOS.

The runner does not blanket-dismiss OS alerts. Android permission auto-grant
does not cover every runtime prompt (including some Android 13+ media flows);
tests that need those prompts must make an explicit, platform-verified choice.
Biometric prompts, app-specific environment switching, account identity
validation, login recovery, verified deep links or launch arguments, simulator
reduce-motion settings, network mocking, and launch-time performance baselines
also need application and device behavior that is not present in this
repository. Do not add generic selectors or accept-all loops for them.
When the login-screen marker is absent, the smoke setup assumes a saved session
and logs out before signing in with the test account. The login/logout/home
accessibility IDs remain placeholders, so the smoke flow needs verified IDs
before it can run against the app.

## How WDIO and Appium work together

The native test flow has five main layers:

1. `package.json` provides the `appium:driver:*` installation commands and
   `test:mobile:*` run commands.
2. `shared/config/env.ts` loads `.env` and validates the platform, app,
   device, Appium host, and Appium port settings.
3. `mobile/wdio.conf.ts` configures the WDIO runner, Appium server or cloud
   endpoint, capabilities, specs, framework, and reporters.
4. `mobile/screens/` contains native screen objects, private locators, and
   single-action methods.
5. `mobile/tests/` contains WDIO/Mocha specs that call screen actions and own
   assertions.

Driver installation is separate from test execution. Run
`npm run appium:driver:android` or `npm run appium:driver:ios` once per machine
to install the pinned Appium platform driver. These drivers translate Appium
commands for Android and iOS:

- Android uses UiAutomator2 8.7.3.
- iOS uses XCUITest 12.22.8.

### Local session lifecycle

For an Android or iOS local run:

```text
npm run test:mobile:<platform>
  -> sets MOBILE_PLATFORM
  -> loads mobile/wdio.conf.ts
  -> loads and validates environment settings
  -> starts the local Appium service
  -> sends Create Session with platform/device/app capabilities
  -> Appium installs or launches the app on the target
  -> WDIO runs mobile/tests/**/*.spec.ts through Mocha
  -> each test uses the shared browser WebDriver object
  -> WDIO sends Delete Session after the suite
  -> the Appium service shuts down
```

The local Appium service is configured in `mobile/wdio.conf.ts` with
`@wdio/appium-service`. It starts Appium at `127.0.0.1:4723` by default. Set
`APPIUM_HOST` or `APPIUM_PORT` to change those values.

The runner validates the app target and platform before execution. Android
sessions use the `UiAutomator2` automation name; iOS sessions use `XCUITest`.
Sessions use either an app file or an installed-app identifier, with optional
UDID and platform version values. Platform reset, permission, timeout, signing,
and port options are documented in the Session capabilities and startup section
and exposed in `.env.example`.

WDIO creates one native session because `maxInstances` is `1`. At runtime, tests
and screen objects use the WDIO `browser` object. There are no manual session
creation or deletion calls: WDIO handles normal Create Session and Delete
Session requests automatically. The suite does not currently define
`afterSession` or `afterTest` hooks.

### BrowserStack session lifecycle

For BrowserStack execution:

```text
BrowserStack npm script
  -> validates the APK or IPA
  -> selects an approved configured device
  -> uploads the app to BrowserStack
  -> sets browser and app environment values
  -> loads mobile/wdio.conf.ts
  -> connects to BrowserStack's remote Appium hub
  -> creates a remote native session
  -> runs mobile/tests/**/*.spec.ts
  -> deletes the remote session
```

BrowserStack mode is selected by `MOBILE_PROVIDER=browserstack`. It does not
start the local Appium service. Instead, `mobile/wdio.conf.ts` connects to
`hub-cloud.browserstack.com/wd/hub` and supplies remote device, OS, app,
username, and access-key capabilities.

The BrowserStack command flow is implemented by
`scripts/run-browserstack.mjs`. The approved device pool is configured in
`mobile/browserstack-device-pool.mjs`.

## Structure and conventions

- `screens/` — screen objects with private locators and one method per user
  action. `screens/base-screen.ts` is for behavior shared across screens, not a
  required parent for every screen. Keep platform-specific selectors inside
  screens and split screen implementations only where platform behavior differs.
- `helpers/` — compound native operations such as scrolling through lazy-loaded
  content. `scrollUntilVisible()` takes a verified native selector (for example,
  an accessibility ID), retries a bounded number of W3C swipes, and waits for
  the target after each swipe. Do not pass XPath selectors.
- `tests/` — Mocha specs with each action and assertion visible in the test.
- `test-data/` — add typed data modules when a real mobile scenario needs
  reusable input. Do not add sample credentials or pretend app data.
- `android/` and `ios/` — platform-specific configuration or notes when needed;
  never store app builds, credentials, or device secrets here.

Keep WDIO/Appium objects out of Playwright pages and fixtures. Add a
mobile helper only for a concrete compound operation used by multiple screens.
There is no required "utils page": locators belong to screens, and simple
WebdriverIO calls should stay direct. Add a framework-neutral utility under
`shared/` only when both runners demonstrably need it.

For React Native screens, prefer stable accessibility labels or identifiers
exposed by the app and avoid XPath. Confirm the rendered native attributes on
the target platform before adding a locator; keep platform differences inside
the screen object.

## BrowserStack CI

The Android and iOS workflows are separate and run on demand:

- [Android Native Tests](../.github/workflows/mobile-android.yml) uses
  `ubuntu-latest`.
- [iOS Native Tests](../.github/workflows/mobile-ios.yml) uses `macos-latest`.

In the repository's **Actions** tab, select the platform workflow and choose
**Run workflow**. Enter the GitHub Actions run ID and artifact name for the app
build. Artifacts must contain exactly one installable `.apk` (Android) or `.ipa`
(iOS). Set `artifact_repository` only when the build artifact is in another
repository. For private cross-repository artifacts, add an
`APP_ARTIFACT_READ_TOKEN` Actions secret with permission to read that
repository's Actions artifacts.

Add these repository Actions secrets:

- `BROWSERSTACK_USERNAME`
- `BROWSERSTACK_ACCESS_KEY`
- `TEST_EMAIL`
- `TEST_PASSWORD`

Configure the approved device pool in
[`browserstack-device-pool.mjs`](./browserstack-device-pool.mjs). BrowserStack's
device API identifies a device by model name and OS version, so entries use
`{ device, osVersion }` pairs rather than device IDs. The runner checks the
configured order against BrowserStack's supported-device and tier-usage APIs,
then asks BrowserStack to start a session on the first candidate below its
device limit. This usage check is a point-in-time snapshot; BrowserStack remains
the final authority when the session is allocated. The pool is intentionally
empty until the account's approved models and versions are added.

Run the device-selection unit tests without BrowserStack credentials:

```bash
npm run test:browserstack:selection
```

For a local BrowserStack run, set `BROWSERSTACK_APP_PATH` to an `.apk` or `.ipa`
in `.env`, add the two credentials above, configure the device pool, then run:

```bash
npm run test:mobile:browserstack:android
npm run test:mobile:browserstack:ios
```

The CI workflows upload Allure results and the generated report as separate
artifacts for each platform. Local Appium runs continue to use the commands in
the Running section above.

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
