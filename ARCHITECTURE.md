# Test Architecture

## Overview

Page Object Model for Playwright web automation, with an isolated WebdriverIO
and Appium scaffold for future native mobile tests. The framework is designed
for smoke and regression testing, with human maintainers and AI agents
contributing.

The architecture prioritizes control over UI changes, explicit test flow visibility, and maintainability at scale.

## Folder Structure

```
pages/              # Page classes (locators + action methods)
  base-page.ts      # Conditional behavior, navigation, scroll
  cart-page.ts      # One method per user action
  checkout-page.ts
  ...
fixtures/           # Test setup and authentication
  site-access.ts    # Optional test-site password protection
  auth.ts           # User login
helpers/            # Utility functions (scroll, waits)
test-data/          # Typed test data (users, cards, stores)
config/
  env.ts            # Shared validated environment values
tests/
  smoke/            # E2E smoke tests
  regression/       # (future) Full regression suite
mobile/
  wdio.conf.ts      # Appium + WebdriverIO runner configuration
  screens/          # Native screen objects
  tests/            # Native Mocha specs
  android/ ios/     # Add platform-specific setup only when required
```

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

`base-page.ts` contains:

- Navigation (`goto`)
- Scroll utilities
- **Conditional behavior that cuts across pages** (alerts, feature-flagged UI)

When a feature flag triggers an alert mid-flow, the page method can call a base page method to dismiss it. One change, zero test edits.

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

### 8. Native Mobile Tests Are Isolated

- Keep native screens, tests, and runner configuration under `mobile/`.
- Screens own locators and expose one user action per method. Tests own
  assertions and show each action explicitly.
- Encapsulate platform-specific selectors in screens; use separate screen
  implementations only when platform behavior actually differs.
- Do not move web pages or Playwright fixtures into a shared layer. Add shared
  `core/` utilities only when both frameworks have a concrete need.
- Appium capabilities and local device/app settings come from environment
  variables, not committed app artifacts or machine-specific values.
- `config/env.ts` contains the small set of validated environment values used by
  both runners; it does not contain framework-specific behavior.

### 9. Reporting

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
npm test -- tests/smoke/registered-customer-purchase.spec.ts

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

| Date       | Decision                                                                    | Reason                                                                                             |
| ---------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 2025-01-15 | Page Object Model with one method per action                                | Provides control point for conditional UI behavior driven by feature flags or A/B tests            |
| 2025-01-15 | Locators co-located in page classes                                         | Most locators never leave their page; co-location reduces files to open when debugging             |
| 2025-01-15 | No flow files, atomic steps in tests                                        | Test body shows full user journey; repeated sequences go in `beforeEach`, not flow abstraction     |
| 2025-01-15 | All assertions in test body, never in page methods                          | Keeps verification visible to test reader; failures point to test, not page class                  |
| 2025-01-15 | Base page contains cross-cutting conditional behavior                       | Feature flags and conditional alerts handled once in base page, not duplicated in every test       |
| 2026-12-07 | Base URL is required in Playwright configuration                            | Prevents tests from silently targeting a site-specific default                                     |
| 2026-12-07 | Mobile Chrome and Mobile Safari projects are enabled                        | Runs the smoke suite against both mobile Chromium and WebKit viewports                             |
| 2026-12-07 | Microsoft Edge is enabled as a branded browser project                      | Desktop Chromium remains the Chrome-compatible baseline; Google Chrome branding is not needed      |
| 2026-12-08 | Native mobile tests live under `mobile/` and use WDIO 10.2.0 + Appium 3.9.1 | Keeps the existing Playwright web structure stable and isolates runner-specific fixtures and types |
| 2026-12-08 | Web and mobile retain separate TypeScript configs and share Allure results  | Prevents framework type coupling while enabling one report after a coordinated run                 |
