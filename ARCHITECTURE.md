# Test Architecture

## Overview

TypeScript automation for Playwright web tests and WebdriverIO/Appium native
mobile tests, with platform-specific code separated from framework-neutral
shared behavior. The framework is designed for smoke and regression testing,
with human maintainers and AI agents contributing.

The architecture prioritizes control over UI changes, explicit test flow visibility, and maintainability at scale.

## Folder Structure

```
shared/                    # Framework-neutral behavior used by both runners
  config/env.ts            # Shared validated environment values
  logging/                 # Add when both runners need the same logger
  api/                     # Add when both runners need the same API helpers
web/
  playwright.config.ts
  pages/                   # Page classes (locators + action methods)
  fixtures/                # Web test setup and authentication
  helpers/                 # Web-specific utilities
  test-data/               # Web scenario data
  tests/
    smoke/
    regression/            # Add when a regression suite is needed
mobile/
  wdio.conf.ts             # Appium + WebdriverIO runner configuration
  browserstack-device-pool.mjs # Approved BrowserStack model/version pairs
  screens/                 # Native screen objects
  tests/                   # Native Mocha specs
  test-data/               # Mobile scenario data
  android/ ios/            # Platform-specific setup only when required
scripts/
  browserstack-device-selection.mjs # Selects the first available configured device
  run-browserstack.mjs               # Uploads the app and runs the selected platform
```

The root `package.json`, lockfile, TypeScript configuration, and CI workflows
remain the entry points for installing dependencies and running checks. Keep
runner-specific code in its platform folder. Add behavior to `shared/` only
when both platforms use it and it does not depend on Playwright or WebdriverIO.

The Playwright projects named `mobile-chrome` and `mobile-safari` emulate
browser viewports; they are not native-app tests. Native tests run independently
through WebdriverIO 10.2.0's Mocha runner and Appium 3.9.1.

## Core Principles

### 1. Page Objects for Control

Each page class holds locators for that page and exposes **one method per user action**.

**Why page objects:**  
When UI behavior changes between actions (feature flags, conditional alerts, A/B variants), page methods provide an interception point. The conditional lives once in the page method. The test stays clean.

**Method design:**

- One method, one action
- Named for what the method _does_, not the outcome it hopes for  
  ✅ `clickCheckoutButton()`  
  ❌ `gotoCheckout()`
- Take parameters for field values, never hardcode
- **No assertions in page methods** — tests own verification

**Example:**

```typescript
// cart-page.ts
clickCheckoutButton(): Promise<void> {
  await this.page.locator(this.checkoutButton).click();
  // No navigation assertion here — test asserts the outcome
}
```

### 2. Locators Live in Page Classes

Locators are private fields in each page class, co-located with the methods that use them.

```typescript
export class CartPage extends BasePage {
  private checkoutButton = 'button:has-text("Checkout")';
  private removeItemIcon = '[data-test="remove-item"]';

  async clickCheckoutButton(): Promise<void> {
    await this.page.locator(this.checkoutButton).click();
  }
}
```

**Why co-located:**  
Most locators never leave the page they belong to. When a page breaks, one file to open.

### 3. Atomic Steps in Test Body

Tests call page methods one action at a time. Each step is visible in the test.

```typescript
test('registered customer purchase', async ({ page }) => {
  const homePage = new HomePage(page);
  const plp = new ProductListPage(page);
  const pdp = new ProductDescriptionPage(page);

  await homePage.open();
  await homePage.clickCategory('Men');
  await plp.clickProduct('Running Shoes');
  await pdp.selectSize('UK 9');
  await pdp.clickAddToCart();

  await expect(page.locator('.cart-count')).toHaveText('1');
});
```

**No flow abstraction.** Each test reads as the full user journey. If a sequence repeats widely, it goes in a `beforeEach`, not a flow method.

### 4. Base Page for Cross-Cutting Behavior

Base page and screen classes contain common runner-specific actions:

- Navigation and common controls (back navigation, keyboard dismissal, arrows,
  chevrons, and common dialog buttons)
- **Conditional behavior that cuts across pages** (alerts, feature-flagged UI)

When a feature flag triggers an alert mid-flow, the page method can call a base page method to dismiss it. One change, zero test edits.

Web scrolling actions live in `web/helpers/scroll.ts`. Use its direct scroll
functions for one movement, or `scrollUntilVisible` when waiting for
scroll-triggered lazy-loaded content.

### 5. All Assertions in Test Body

Page methods perform actions. Tests verify outcomes.

**Why:**

- The test reader sees what is being checked
- Failures point to the test, not into a page class
- Methods can be reused where different outcomes are expected

### 6. Fixtures Handle Setup

- `siteAccess` — protected test-site password handling
- `auth` — user login (opt-in per test via `@loggedIn` fixture)

### 7. Test Data in TypeScript

- `test-data/users.ts` — credentials, addresses
- `test-data/payment-cards.ts` — test gateway cards
- `test-data/stores.ts` — click & collect locations
- `test-data/gift-cards.ts` — gift card codes
- `test-data/worker-cart.ts` — API-seeded cart example data

### 8. API Data Setup

`shared/api/api-client.ts` provides a framework-neutral JSON GET/POST client backed
by Node's `fetch`, so Playwright and WebdriverIO/Mocha tests can request setup
data without coupling API access to either runner. It supports JSON GET and
POST requests. Configure `API_BASE_URL` and, when needed, `API_TOKEN` in the
local environment; the token is sent as a Bearer token. The client is opt-in:
create it in the individual test that needs service data, then keep the
returned data typed and pass it to the relevant page or screen actions. Use the
service's verified route and response schema; do not add assumed endpoints or
sample service data to the framework.

```typescript
const api = createApiClient();
const giftCard = await api.get<GiftCardCode>(
  requiredEnv(env.giftCardApiPath, 'GIFT_CARD_API_PATH'),
);
await checkout.fillGiftCard(giftCard.code);
```

The full-coverage gift-card redemption scenario demonstrates this setup.
Configure its relative route with `GIFT_CARD_API_PATH`; the API response is
expected to match the existing `GiftCardCode` shape. No service URL or route is
hardcoded because the repository does not define one.

### Worker-scoped authentication and Auth0 API fixtures

`web/fixtures/worker-auth.ts` provides `workerAuth`, a worker-scoped UI login
fixture. It signs in through the application's Auth0-backed login page with
`TEST_EMAIL` and `TEST_PASSWORD`, captures the resulting Playwright storage
state in memory, and supplies that state to each test browser context owned by
the worker. The homepage example confirms the signed-in state by checking that
no sign-in link or button is visible. This is a browser login, separate from the
machine-to-machine token used for API setup.

`web/fixtures/worker-api.ts` exports `workerApiFixture`, also available as
`workerApi` from `web/fixtures/index.ts`. The composed `workerAuthApi` fixture
provides both worker fixtures. It lazily obtains an Auth0
machine-to-machine token with the `client_credentials` grant once per worker,
then builds the shared API client with that token. Required settings are
`AUTH0_ISSUER_URL`, `AUTH0_AUDIENCE`, `AUTH0_CLIENT_ID`,
`AUTH0_CLIENT_SECRET`, and `API_BASE_URL`. The Auth0 application must be
authorized for the API audience and its required permissions.

The fixture's `WorkerApiFactory` exposes the worker index, a namespace, a
`createId(label)` helper, and `create(path, label, payloadBuilder)` for
POST-backed test data creation. The factory supplies a unique ID to the
payload builder; tests must put it in a service-supported unique field. API
routes, schemas, uniqueness fields, and deletion are application-specific and
remain the test author's responsibility. No service cleanup endpoint is
assumed.

Identifiers combine `TEST_RUN_ID` and Playwright's `workerInfo.workerIndex`,
plus a random ID suffix. Set `TEST_RUN_ID` uniquely for each independent
CI job/shard (the Playwright workflow uses the GitHub run, attempt, and job);
without it, the fixture generates a random namespace. Local and CI executions
use the same mechanism. `workerIndex` is only unique within a Playwright
invocation, so it must not be used by itself to distinguish separate shards or
jobs. The current CI config intentionally has one worker; pass
`--workers=N` to opt into parallel CI execution only after confirming the
target system supports it. The `workerApi` fixture authenticates API setup
requests only; `workerAuth` separately provides an authenticated browser
session for the app's user login.

`web/tests/smoke/worker-api-fixtures.spec.ts` contains two examples: worker UI
login followed by a homepage check, and a combined worker-auth/API setup that
seeds a cart before opening the bag page. The cart route and payload schema are
intentionally placeholders in `web/test-data/worker-cart.ts`; configure
`WORKER_CART_SEED_PATH`, `WORKER_CART_PRODUCT_ID`, and
`WORKER_CART_PRODUCT_NAME` and adapt the payload builder to the real API. The
API must associate the cart with the logged-in user and return JSON. The
worker-auth fixture reuses one test account in each worker; use accounts
per-worker if your application's per-user state can conflict under parallel
execution.

### 9. Native Mobile Tests, Runner, and Session Lifecycle

- Keep native screens, tests, and runner configuration under `mobile/`.
- Screens own locators and expose one user action per method. Tests own
  assertions and show each action explicitly.
- Fixed WDIO/Appium element locators are private getters that return
  `browser.$(...)`; accessing a getter creates a fresh element lookup instead of
  retaining a resolved element across screen changes. Keep parameterized
  selector searches in focused helpers when a fixed getter cannot represent
  them.
- Encapsulate platform-specific selectors in screens; use separate screen
  implementations only when platform behavior actually differs.
- Do not move web pages or Playwright fixtures into a shared layer. Add
  framework-neutral `shared/` utilities only when both runners have a concrete
  need.
- Appium capabilities and local device/app settings come from environment
  variables, not committed app artifacts or machine-specific values.
- `shared/config/env.ts` contains the small set of validated environment values used by
  both runners; it does not contain framework-specific behavior.

#### WDIO runner and Appium service

The native test command uses WDIO's CLI and local runner. WDIO loads
`mobile/wdio.conf.ts`, starts its configured services, schedules test workers,
creates WebDriver sessions, runs the configured test framework, and collects
results. For local runs, `@wdio/appium-service` starts and stops the Appium
server. For BrowserStack runs, the Appium service is omitted and WDIO connects
to the configured remote endpoint instead.

The session is created before the spec runs: the WDIO worker sends the W3C
`POST /session` request with the configured capabilities. Appium and the
selected platform driver use those capabilities to select the device and
install or launch the app. WDIO sends `DELETE /session/{sessionId}` when the
worker finishes. Tests use the worker's existing `browser` session; they do
not start or stop Appium sessions themselves. With one capability and
`maxInstances: 1`, this configuration runs one worker/session at a time.

#### Capabilities are explicit run configuration

Capabilities are not hidden WDIO internals: they are the session request's
input, and Appium drivers interpret them. They normally vary by run target
(Android versus iOS, local versus cloud, device/app build), not by individual
test. The configuration selects `platformName` and `appium:automationName`,
requires the device, and supports either a local app file or an already
installed app identifier. It accepts optional UDID and OS version and supplies
BrowserStack's remote app and authentication options when that provider is
selected.

The runner explicitly defaults to `noReset=false` and `fullReset=false`; it
rejects conflicting reset flags and requires a local app file for local
`fullReset` (BrowserStack uses its uploaded app reference). Android defaults
enable permission grants; local sessions also enable unlock skipping and
system-file cleanup. A WDIO `before` hook handles only recognized native
permission prompts and waits for the splash marker to disappear. Unknown alerts
fail rather than being accepted. iOS alert auto-acceptance is disabled, local
WDA reuse is enabled by default, and real-device signing values are validated when requested. See
`mobile/README.md` and `.env.example` for the supported settings. WDIO element
waits are kept short; screen-specific waits must target a verified element.

The current runner is serial (`maxInstances: 1`). If separate processes are
run concurrently, assign unique Android `systemPort` or iOS `wdaLocalPort` and
`mjpegServerPort` values. Increase parallelism only with a device matrix and
resource allocation that avoids port collisions. Do not add app-specific
environment switching, alert choices, authentication recovery, biometrics,
deep links, launch arguments, network mocking, simulator accessibility
settings, or performance baselines until the app's selectors and supported
test hooks are known.

#### Why this project uses Mocha

The WDIO test runner needs a test framework to discover and execute specs.
This project uses `@wdio/mocha-framework`; Mocha provides the `describe`/`it`
test structure and suite/test lifecycle hooks (`before`, `beforeEach`,
`afterEach`, `after`). Those hooks are useful for scoped setup and cleanup, but
Mocha is not included only for hooks. WDIO's `expect` assertion API comes from
`@wdio/globals`, independently of Mocha.

WDIO also supports other framework adapters, such as Jasmine or Cucumber.
Choosing one instead means using its WDIO adapter, configuration, test syntax,
and lifecycle conventions; it does not mean the WDIO test runner has no test
framework. Running without a framework would instead require a standalone
WebdriverIO script or a custom framework adapter, with test discovery,
assertions, lifecycle, and reporting responsibilities handled separately.
Mocha is retained because it is a lightweight fit for these TypeScript specs
and provides the hooks needed for test-scoped setup without hiding actions in
screen methods.

### 10. Reporting

Playwright and WebdriverIO keep their native reporters and also write Allure
results to `allure-results/`. Each runner sets a distinct `parentSuite` label.
For a combined report, clear raw results before the batch, run all desired suites
without clearing between them, and generate the report once.

## Locator Strategy

Priority order:

1. `data-testid` — stable contract with developers
2. `getByLabel` — accessible forms
3. `getByRole` — semantic elements
4. `getByText` — visible labels (exact match preferred)
5. CSS selectors — last resort

## Test Organization

Each spec represents one user journey:

| Test                                   | Journey                                                                                                           |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `registered-customer-purchase.spec.ts` | Login → PLP → PDP → Size Guide → Store Availability → Add to Bag → Checkout → Payment → Thank You → Order Details |
| `digital-gift-card-purchase.spec.ts`   | Digital Gift Card PDP → Recipient Details → Add to Bag → Checkout → Payment → Thank You                           |
| `gift-card-redemption.spec.ts`         | Add Product → Checkout → Apply Gift Card → (if balance remains) Card Payment → Thank You                          |
| `physical-gift-card-purchase.spec.ts`  | Physical Gift Card PDP → Add to Bag → Checkout → Payment → Thank You                                              |
| `click-and-collect-purchase.spec.ts`   | PDP → Check Store Availability → Select Store → Add to Bag → Checkout → Payment → Thank You → Order Details       |

## Running Tests

```bash
# All smoke tests
npm test

# Single test
npm test -- web/tests/smoke/registered-customer-purchase.spec.ts

# With UI
npm test -- --ui

# Native Android/iOS tests (requires local app, device, and platform setup)
npm run test:mobile:android
npm run test:mobile:ios

# Generate a combined Allure report after running the desired suites
npm run allure:report
```

## Environment Variables

Create `.env` from `.env.example`:

```
BASE_URL=<your-test-url>
SITE_PASSWORD=your-site-password
TEST_EMAIL=your-test-email@example.com
TEST_PASSWORD=your-test-password
```

## What I Will Not Do

These are design constraints for this framework, with reasoning:

| I will not                                  | Why not                                                                                                                                                        |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Group multiple field inputs into one method | Each field can fail independently; a grouped method hides which field, which interaction, which condition caused the failure                                   |
| Name methods for outcomes (`gotoCheckout`)  | The method clicks a button; whether navigation succeeded is what the assertion checks; outcome-named methods make failures harder to read                      |
| Put assertions in page methods              | The test reader cannot see what is being verified; failures point into the class, not the test; methods cannot be reused where different outcomes are expected |
| Nest page methods (one calls another)       | Real steps move further from the test with each level; the test reads cleanly and fails opaquely                                                               |
| Compress sequences to shorten tests         | Test length reflects coverage depth; wrapping steps in a method does not reduce coverage, it makes it invisible                                                |
| Create flow files for repeated sequences    | Atomic steps stay visible; if a sequence repeats widely, it goes in `beforeEach`, not a flow abstraction                                                       |

## Key Decisions Log

| Date       | Decision                                                                                         | Reason                                                                                                |
| ---------- | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| 2025-01-15 | Page Object Model with one method per action                                                     | Provides control point for conditional UI behavior driven by feature flags or A/B tests               |
| 2025-01-15 | Locators co-located in page classes                                                              | Most locators never leave their page; co-location reduces files to open when debugging                |
| 2025-01-15 | No flow files, atomic steps in tests                                                             | Test body shows full user journey; repeated sequences go in `beforeEach`, not flow abstraction        |
| 2025-01-15 | All assertions in test body, never in page methods                                               | Keeps verification visible to test reader; failures point to test, not page class                     |
| 2025-01-15 | Base page contains cross-cutting conditional behavior                                            | Feature flags and conditional alerts handled once in base page, not duplicated in every test          |
| 2026-12-07 | Base URL is required in Playwright configuration                                                 | Prevents tests from silently targeting a site-specific default                                        |
| 2026-12-07 | Mobile Chrome and Mobile Safari projects are enabled                                             | Runs the smoke suite against both mobile Chromium and WebKit viewports                                |
| 2026-12-07 | Microsoft Edge is enabled as a branded browser project                                           | Desktop Chromium remains the Chrome-compatible baseline; Google Chrome branding is not needed         |
| 2026-12-08 | Native mobile tests live under `mobile/` and use WDIO 10.2.0 + Appium 3.9.1                      | Isolates runner-specific setup, fixtures, and types from web automation                               |
| 2026-12-08 | Web and mobile retain separate TypeScript configs and share Allure results                       | Prevents framework type coupling while enabling one report after a coordinated run                    |
| 2026-12-08 | Web, mobile, and framework-neutral code have explicit `web/`, `mobile/`, and `shared/` ownership | Makes handoff boundaries easy to discover without coupling the two runners                            |
| 2026-12-08 | BrowserStack Android and iOS CI runs are separate, manually dispatched workflows                 | Keeps platform artifacts and reports distinct while allowing each workflow to consume an app artifact |
| 2026-12-08 | Native mobile specs use the WDIO Mocha adapter and explicit minimal capabilities                 | Uses Mocha for spec structure/hooks and keeps device/session requirements visible per run             |
| 2026-12-09 | Framework-neutral API setup uses a shared TypeScript fetch client                                | Lets individual Playwright and WDIO tests fetch typed setup data without adding a Java runtime        |
| 2026-12-09 | Native screen locators use WDIO element getters                                                  | Keeps selectors co-located while ensuring each access performs a fresh lookup for dynamic screens     |
| 2026-12-10 | Playwright worker API fixture uses Auth0 client credentials and worker-namespaced IDs            | Isolates API-created setup data without coupling browser user login to service authentication         |
| 2026-12-10 | Worker UI auth stores browser state in memory and composes separately with the API fixture       | Reuses login within a worker while keeping user sessions and machine API tokens distinct              |
