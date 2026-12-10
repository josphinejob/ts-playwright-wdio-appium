# Unified Test Automation Framework

TypeScript test automation for web applications and native Android/iOS apps.
Playwright runs web and mobile-browser tests; WebdriverIO (WDIO) and Appium run
native mobile tests. A small shared API client supports JSON GET and POST
requests for test setup. Allure combines web and native test results.

## What this repository can test

- **Web UI:** Playwright Test with Chromium, Firefox, WebKit, and emulated
  Pixel 5 / iPhone 12 browser projects.
- **Native mobile UI:** WDIO 10.2.0, Appium 3.9.1, Android UiAutomator2, and
  iOS XCUITest. Run against a local emulator/device or BrowserStack App Automate.
- **API-backed setup:** `shared/api/api-client.ts` is a typed JSON `GET`/`POST`
  client used to fetch or create test data (for example, gift-card data before
  a web UI journey).
  There is **not** a standalone API test runner or API-only test suite in this
  repository.
- **Reports and checks:** Playwright HTML reports, combined Allure reports,
  ESLint, Prettier, and TypeScript checks for both web and mobile code.

## Prerequisites

For framework installation and web tests:

- Git
- Node.js **26.14.0**, as pinned in `.nvmrc`, and its bundled npm
- A supported desktop OS (macOS, Windows, or Linux)

Native tests need additional platform tooling:

- **Android:** Android Studio, Android SDK Platform-Tools (`adb`), an emulator
  or USB-debugging-enabled device, and a Java JDK supported by the installed
  Android tooling. Install and start the Appium driver as described below.
- **iOS:** macOS, Xcode and its command-line tools, plus an iOS simulator or
  configured device. XCUITest and iOS simulator/device tests cannot run on
  Windows or Linux.
- **BrowserStack:** a BrowserStack App Automate account, credentials, an app
  build (`.apk` or `.ipa`), and an approved device pool configured in
  `mobile/browserstack-device-pool.mjs`.

No separate global Playwright, WDIO, Appium server, Allure CLI, or Java
installation is needed for web tests and Allure reports. These Node tools are
installed locally by `npm ci`; the native Appium platform drivers are installed
once with the project commands below. Android/iOS SDKs and Xcode remain
platform prerequisites.

## Install the framework

Install Node.js 26.14.0 with your preferred Node version manager. On macOS or
Linux with `nvm`, run the following from the repository root:

```bash
nvm install
nvm use
npm ci
```

On Windows, install Node.js 26.14.0 with `nvm-windows` or the official Node.js
installer, then run `npm ci` from the repository root.

`npm ci` installs the locked development dependencies, including Playwright,
WDIO, Appium, TypeScript, ESLint, Prettier, and Allure. It also installs the
repository's Git hooks. Do not use `npm install` for a normal clean setup;
`npm ci` keeps the dependency versions from `package-lock.json`.

### Configure the environment

Create a local environment file:

```bash
cp .env.example .env
```

Edit `.env` and set `BASE_URL` to the application under test. Add only the
credentials and test data required by the scenario you intend to run. The
`.env*` files are ignored by Git; never commit credentials, app builds, or
tokens.

`BASE_URL` is required for Playwright. Common optional values are:

| Variables                                                                                                                  | Used for                                           |
| -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `SITE_PASSWORD`                                                                                                            | Protected test sites                               |
| `TEST_EMAIL`, `TEST_PASSWORD`                                                                                              | Scenarios that sign in                             |
| `TEST_CARD_NUMBER`, `TEST_CARD_EXPIRY`, `TEST_CARD_CVV`, `TEST_CARD_NAME`, `TEST_MASTERCARD_NUMBER`, `TEST_GIFT_CARD_CODE` | Purchase and gift-card test data                   |
| `API_BASE_URL`, `API_TOKEN`, `GIFT_CARD_API_PATH`                                                                          | API-backed gift-card test setup; token is optional |
| `AUTH0_ISSUER_URL`, `AUTH0_AUDIENCE`, `AUTH0_CLIENT_ID`, `AUTH0_CLIENT_SECRET`, `TEST_RUN_ID`                              | Worker API setup and test-data namespace           |
| `WORKER_CART_SEED_PATH`, `WORKER_CART_PRODUCT_ID`, `WORKER_CART_PRODUCT_NAME`                                              | Example worker API cart-seeding test               |

Use the verified base URL, API route, credentials, and test data for your
environment. The framework intentionally does not invent service endpoints or
test accounts. See [`.env.example`](./.env.example) for the full list of
supported mobile and BrowserStack options.

### Install Playwright browsers

On macOS or Windows:

```bash
npm run install:browsers
```

On Linux, install the browser system dependencies as well:

```bash
npx playwright install --with-deps chromium firefox webkit
```

The configured browser set is Chromium, Firefox, and WebKit. Install browsers
again if you later add a browser not covered by this command.

## Run web tests

Run commands from the repository root:

```bash
# Run all web specs across all configured browser projects
npm test

# Run one spec in the configured browser projects
npm test -- web/tests/smoke/home.spec.ts

# Run a single browser project
npm run test:chromium
npm run test:firefox
npm run test:webkit

# Run mobile browser viewport projects (not native-app tests)
npm run test:mobile-chrome
npm run test:mobile-safari

# Run the sanity-tagged tests, smoke-tagged tests, or headed tests
npm run test:sanity
npm run test:smoke
npm run test:headed

# Open Playwright's interactive UI
npm test -- --ui
```

Additional configured commands:

```bash
npm run test:au       # loads .env.au
npm run test:nz       # loads .env.nz
npm run test:env1     # loads .env.env1
npm run test:env2     # loads .env.env2
```

Create the corresponding ignored environment file before using a regional or
isolated-environment command. These commands do not create or populate
environment files.

## Run API-backed setup

The shared API client is for test setup, not a separate API test runner. For
the API-backed full-coverage gift-card scenario, set `API_BASE_URL` and
`GIFT_CARD_API_PATH` in `.env`; set `API_TOKEN` if the service requires a
Bearer token. The configured route must return the `GiftCardCode` response
shape expected by the scenario. Then run:

```bash
npm test -- web/tests/smoke/gift-card-redemption.spec.ts \
  --project=chromium --grep "apply gift card with full coverage"
```

The `workerAuth` fixture signs into the app once per worker and reuses browser
storage state; `workerApi` uses Auth0's client-credentials grant for API setup.
The [worker fixture examples](./web/README.md#worker-scoped-authentication-and-api-data)
show a homepage login check and an API-seeded signed-in cart.
More detail is in
[web/README.md](./web/README.md#api-driven-test-setup) and
[ARCHITECTURE.md](./ARCHITECTURE.md#8-api-data-setup).

## Run native Android tests

1. Install Android Studio and, in its SDK Manager, install Android SDK
   Platform-Tools and the SDK platform required by the app. Create/start an
   emulator or connect an Android device with USB debugging enabled.
2. Verify that `adb devices` lists the target device. Configure `ANDROID_HOME`
   / `ANDROID_SDK_ROOT` and `JAVA_HOME` as required by your Android SDK
   installation.
3. Install the project's pinned Appium Android driver once:

   ```bash
   npm run appium:driver:android
   ```

4. In `.env`, set `MOBILE_DEVICE_NAME` and either:
   - `MOBILE_APP_PATH` to an existing app build; or
   - `MOBILE_APP_PACKAGE` and `MOBILE_APP_ACTIVITY` for an app already
     installed on the device.
5. Run the suite:

   ```bash
   npm run test:mobile:android
   ```

WDIO starts the local Appium service. The default Appium endpoint is
`127.0.0.1:4723`. The suite also requires the app's accessibility IDs to match
the native screen locators. The current mobile smoke example marks app-specific
IDs as placeholders; verify and replace those against the actual app before
expecting the scenario to pass.

## Run native iOS tests

1. On macOS, install Xcode and its command-line tools, then install/start an
   iOS simulator or configure a device. For command-line tools, run:

   ```bash
   xcode-select --install
   ```

2. Install the project's pinned Appium iOS driver once:

   ```bash
   npm run appium:driver:ios
   ```

3. In `.env`, set `MOBILE_DEVICE_NAME` and either `MOBILE_APP_PATH` to an app
   build or `MOBILE_BUNDLE_ID` for an already-installed app. Set
   `MOBILE_DEVICE_UDID` or `MOBILE_PLATFORM_VERSION` when needed. Real-device
   signing may require `MOBILE_IOS_REAL_DEVICE=true` plus
   `MOBILE_XCODE_ORG_ID` and `MOBILE_XCODE_SIGNING_ID`.
4. Run the suite:

   ```bash
   npm run test:mobile:ios
   ```

WDIO starts the local Appium service. iOS tests require macOS and Xcode. For
all mobile settings, reset behavior, permissions, and troubleshooting, see
[mobile/README.md](./mobile/README.md).

## Run native tests on BrowserStack

Set these values in an ignored local `.env` file:

```dotenv
MOBILE_PROVIDER=browserstack
BROWSERSTACK_USERNAME=<your-username>
BROWSERSTACK_ACCESS_KEY=<your-access-key>
BROWSERSTACK_APP_PATH=<path-to-apk-or-ipa>
TEST_EMAIL=<test-account>
TEST_PASSWORD=<test-password>
```

Add approved `{ device, osVersion }` pairs to
`mobile/browserstack-device-pool.mjs`; the pool is intentionally empty until
the account's supported devices are known. Then run the applicable command:

```bash
npm run test:mobile:browserstack:android
npm run test:mobile:browserstack:ios
```

The scripts upload the app, select an available configured device, and run the
WDIO suite remotely. BrowserStack credentials and app builds must never be
committed. The native mobile guide describes the manually dispatched CI
workflows and their required Actions secrets:
[mobile/README.md](./mobile/README.md#browserstack-ci).

## Reports

Playwright writes its HTML report to `playwright-report/`; native Allure results
and Playwright Allure results are written to `allure-results/`.

```bash
# Open the most recent Playwright HTML report
npm run report

# Generate and open an Allure report
npm run allure:report
npm run allure:open
```

To create one Allure report containing both web and native runs, clean once,
run each desired suite without cleaning between them, then generate/open the
report:

```bash
npm run allure:clean
npm test
npm run test:mobile:android
npm run allure:report
npm run allure:open
```

Replace the native command with the iOS or BrowserStack command as appropriate.
Allure Report 3 is included as a local Node package and does not require Java.

## Quality checks

```bash
npm run typecheck     # checks web and mobile TypeScript projects
npm run lint
npm run format:check
npm run check         # runs all three checks above
```

## Framework structure and guides

- [`web/`](./web) — Playwright config, page objects, fixtures, test data, and
  browser tests. See [web/README.md](./web/README.md).
- [`mobile/`](./mobile) — WDIO/Appium config, native screens, and tests. See
  [mobile/README.md](./mobile/README.md).
- [`shared/`](./shared) — framework-neutral environment parsing and the JSON
  API client.
- [`scripts/`](./scripts) — BrowserStack device selection and app upload/run
  helpers.
- [ARCHITECTURE.md](./ARCHITECTURE.md) — design principles and decision log.

The Playwright `mobile-chrome` and `mobile-safari` projects emulate browser
viewports. They do not test installed native apps. Keep web and native setup
separate; the detailed platform guides document their locators, test structure,
and runner behavior.
