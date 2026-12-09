# AGENTS.md

Instructions for AI coding agents working in this repo (Playwright web and
WebdriverIO/Appium native mobile automation).

## First Step, Always

Read [ARCHITECTURE.md](./ARCHITECTURE.md) before creating or changing any test, page class, fixture, or test data. It defines the design philosophy, folder map, and decision log. If this file and ARCHITECTURE.md disagree, ARCHITECTURE.md wins.

## Where Things Go

| You need to...                                   | Go to                                                              |
| ------------------------------------------------ | ------------------------------------------------------------------ |
| Find or define how an element is located         | Inside the page class in `pages/<page-name>.ts` as a private field |
| Add a user action method                         | Inside the page class in `pages/<page-name>.ts`                    |
| Add conditional behavior (alerts, feature flags) | `pages/base-page.ts`                                               |
| Scroll or other compound Playwright logic        | `helpers/`                                                         |
| Change setup (site protection, login)            | `fixtures/`                                                        |
| Add or change test data                          | `test-data/`                                                       |
| Add a scenario                                   | `tests/smoke/<scenario-name>.spec.ts`                              |
| Add a native screen/action                       | `mobile/screens/`                                                  |
| Add a native scenario                            | `mobile/tests/<scenario-name>.spec.ts`                             |
| Change Appium/WDIO setup                         | `mobile/wdio.conf.ts`                                              |
| Change shared environment parsing                | `config/env.ts`                                                    |
| Add environment variables                        | `.env.example` (placeholder names only), never commit real values  |

## Hard Rules

1. **Locators live in page classes.** Define Playwright locators as private fields and WDIO/Appium element locators as private getters near the top of each page or screen class. A WDIO getter should return `browser.$(...)` so every property access creates a fresh element lookup; do not cache resolved elements.

2. **One method per user action.** `clickCheckoutButton()`, not `gotoCheckout()`. Name for what the method does, not the outcome.

3. **No assertions in page methods.** Page methods perform actions. Tests verify outcomes. Assertions belong in test body only.

4. **Atomic steps in test body.** Call page methods one action at a time. Each step must be visible in the test.

5. **No flow files.** Do not create `flows/`. If a sequence repeats, put it in a `beforeEach` block, not a flow abstraction.

6. **No nesting page methods.** One page method must not call another page method. Keep actions atomic.

7. **No grouping field inputs.** `fillEmailField(email)`, `fillPasswordField(password)` — not `fillLoginForm(email, password)`. Each field can fail independently.

8. **No inline test data** in specs or page methods. Take data from `test-data/` and pass it as parameters.

9. **Never commit secrets.** Secrets are read from `process.env` only.

10. **Do not wrap single Playwright calls** (`click`, `fill`, `hover`, `scrollIntoViewIfNeeded`). Use them directly in page methods.

11. **No `page.waitForTimeout`, no `networkidle`.** Wait on an element, a specific response, or use `expect.poll`.

12. **For Playwright specs, import `test` and `expect` from `@playwright/test`.**
13. **Keep WDIO/Appium code inside `mobile/`.** Do not import Playwright pages or fixtures into native tests.
14. **Native screens own locators and single-action methods.** Assertions belong in WDIO/Mocha test bodies.
15. **Do not invent app-specific selectors, capabilities, credentials, or journeys.** Use verified app/device details.
16. **Do not use XPath for native mobile locators.** Use native Appium selectors, such as Android UiAutomator, iOS predicates/class chains, or accessibility IDs.
17. **Use WDIO getters for fixed native locators.** Define each selector once in a private getter that returns `browser.$(...)`, and access the getter directly in the screen action. Keep parameterized selector searches in focused helpers when a fixed getter cannot represent the locator.

## Page Method Design

### Correct:

```typescript
export class CheckoutPage extends BasePage {
  private checkoutButton = 'button:has-text("Checkout")';
  private emailField = 'input[name="email"]';

  async clickCheckoutButton(): Promise<void> {
    await this.page.locator(this.checkoutButton).click();
  }

  async fillEmailField(email: string): Promise<void> {
    await this.page.locator(this.emailField).fill(email);
  }
}
```

### Incorrect:

```typescript
// ❌ Outcome-based naming
async gotoCheckout(): Promise<void> {
  await this.page.locator(this.checkoutButton).click();
}

// ❌ Assertion in page method
async clickCheckoutButton(): Promise<void> {
  await this.page.locator(this.checkoutButton).click();
  await expect(this.page).toHaveURL(/checkout/);  // NO
}

// ❌ Grouped field inputs
async fillCheckoutForm(email: string, phone: string): Promise<void> {
  await this.fillEmailField(email);
  await this.fillPhoneField(phone);
}

// ❌ Nested page methods
async completeCheckout(): Promise<void> {
  await this.fillEmailField('test@example.com');
  await this.clickCheckoutButton();
}
```

## Test Structure

### Correct:

```typescript
test('registered customer purchase', async ({ page }) => {
  const homePage = new HomePage(page);
  const plp = new ProductListPage(page);
  const pdp = new ProductDescriptionPage(page);
  const cart = new CartPage(page);

  await homePage.open();
  await homePage.clickCategory('Men');

  await plp.clickProduct('Running Shoes');

  await pdp.selectSize('UK 9');
  await pdp.clickAddToCart();
  await expect(page.locator('.cart-count')).toHaveText('1');

  await cart.open();
  await cart.clickCheckoutButton();
  await expect(page).toHaveURL(/checkout/);
});
```

### Incorrect:

```typescript
// ❌ Flow abstraction hiding steps
test('registered customer purchase', async ({ page }) => {
  await navigateToProduct('Running Shoes'); // What does this do?
  await addToCart('UK 9'); // Which steps are hidden?
  await completeCheckout(); // Can't see what's being verified
});
```

## Locator Priority

1. `data-testid` — stable contract with developers
2. `getByLabel` — accessible forms
3. `getByRole` — semantic elements
4. `getByText` — visible labels (exact match preferred)
5. CSS selectors — last resort

Make each locator match exactly one element where one is intended.

## Naming Conventions

- Page files: `checkout-page.ts`, `product-description-page.ts`
- Test files: `registered-customer-purchase.spec.ts` (plain scenario names, no `e2e` prefix)
- Page methods: camelCase, action verb first (`clickCheckoutButton`, `fillEmailField`, `selectSize`)
- Private locator fields/getters: camelCase (`checkoutButton`, `emailField`)

## Before Finishing a Change

1. Run `npm run typecheck`.
2. Run `npm run lint`.
3. Run `npm run format:check`.
4. Run the affected test: `npm test -- tests/smoke/<test-name>.spec.ts`.
5. Run the smoke suite when the environment and credentials are available: `npm run test:smoke`.
6. Confirm no locators leaked into test body (they should be in page classes).
7. Confirm no inline test data (should come from `test-data/`).
8. Confirm no assertions in page methods (should be in test body).
9. If you made a structural decision, add it to the decision log in ARCHITECTURE.md.
10. Run `npm run typecheck` to check both the web and mobile TypeScript projects.
11. Run mobile tests only when the required app build, Appium driver, and device/simulator are available.

## When Unsure

Do not invent selectors, credentials, URLs, store names, or test data. Ask the user, or leave a clearly marked placeholder with a comment.

## What to Avoid (Design Constraints)

Read ARCHITECTURE.md § "What I Will Not Do" for the full list. Key constraints:

- No grouping multiple fields into one method
- No outcome-based method names
- No assertions in page methods
- No nesting page methods
- No flow files or flow abstractions
- No shortening tests by hiding steps in methods
