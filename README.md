# ts-playwright-wdio-appium

Playwright + TypeScript test automation framework.

## Quick Start

1. Install the Node.js version in `.nvmrc` (currently `26.14.0`) and npm. GitHub
   Actions uses this same version.

2. Install the project's pinned dependencies from the lockfile:

   ```bash
   npm ci
   ```

   Playwright Test is pinned to `1.65.2` in `package.json` and
   `package-lock.json`.

3. Install the active Playwright browsers:

   ```bash
   npm run install:browsers
   ```

   On Linux or a restricted environment, install operating-system dependencies too:

   ```bash
   npx playwright install --with-deps chromium firefox webkit
   ```

   Microsoft Edge is disabled in `playwright.config.ts`; no Edge download is needed.

4. Create `.env` from `.env.example`:

   ```bash
   cp .env.example .env
   ```

5. Fill in the test site URL, credentials, and test payment details in `.env`:

   ```dotenv
   BASE_URL=https://your-test-site.example
   SITE_PASSWORD=your-site-password
   TEST_EMAIL=your-test-email@example.com
   TEST_PASSWORD=your-test-password
   TEST_CARD_NUMBER=your-test-card-number
   TEST_CARD_EXPIRY=MM/YY
   TEST_CARD_CVV=123
   TEST_CARD_NAME=TEST USER
   TEST_MASTERCARD_NUMBER=your-test-mastercard-number
   TEST_GIFT_CARD_CODE=your-test-gift-card-code
   ```

6. See [Running Tests](#running-tests) for the available test commands.

## Prerequisites

- Node.js version in `.nvmrc` (matches GitHub Actions)
- npm
- A test site URL
- Playwright browser binaries
- Test site credentials and payment test data when required by a scenario

Never commit `.env`, `.env.au`, or `.env.nz`. The repository ignores these files and only tracks `.env.example` as a safe template.

## Browser Projects

The active Playwright projects are:

| Project         | Browser/Device        |
| --------------- | --------------------- |
| `chromium`      | Desktop Chrome        |
| `firefox`       | Desktop Firefox       |
| `webkit`        | Desktop Safari/WebKit |
| `mobile-chrome` | Pixel 5 profile       |
| `mobile-safari` | iPhone 12 profile     |

The mobile profiles reuse Chromium and WebKit; they do not require additional
browser downloads. Microsoft Edge is commented out in `playwright.config.ts`.
Enable that project and install Edge separately only if you need it.

## Regional Environment Files

The framework supports regional environment files. For example:

```dotenv
# .env.au
BASE_URL=https://your-au-test-site.example
```

# Run using that file

npm run test:au

Each regional script loads its matching file and exposes values through
`process.env`. See [package.json](./package.json) for the other available
regional scripts.

## Folder Structure

```
pages/              # Page classes (locators + action methods)
  base-page.ts      # Navigation, scroll, conditional behavior
  cart-page.ts
  checkout-page.ts
  ...
fixtures/           # Test setup (site-access, auth)
test-data/          # Users, cards, stores, gift cards
tests/
  smoke/            # E2E smoke test specs
```

## Architecture Principles

- **Page Object Model:** One method per user action, locators co-located in page classes
- **Atomic steps in tests:** Each action visible in test body
- **Assertions in test body:** Page methods perform actions, tests verify outcomes
- **Base page for conditional behavior:** Feature flags, alerts handled once

Read [ARCHITECTURE.md](./ARCHITECTURE.md) for full design rationale.

## Running Tests

```bash
# All active projects
npm test

# Sanity check across all active projects
npm run test:sanity

# Sanity check with visible browser windows
npm run test:sanity -- --headed

# One browser project
npm run test:chromium

# One test file
npm test -- tests/smoke/registered-customer-purchase.spec.ts
```

For other browser-specific, regional, and utility commands, see the `scripts`
section in [package.json](./package.json). Append Playwright options after `--`,
for example `npm test -- --grep @smoke`.

## GitHub Actions

The Playwright workflow runs the type-check, lint and formatting checks, installs
the active browser engines, runs the test suite, and uploads the HTML report.
It uses `npm ci` so CI uses the committed lockfile.

Add these repository Actions secrets for tests that need them:

- `BASE_URL` (required): URL of the application under test
- `SITE_PASSWORD`, `TEST_EMAIL`, `TEST_PASSWORD`
- `TEST_CARD_NUMBER`, `TEST_CARD_EXPIRY`, `TEST_CARD_CVV`, `TEST_CARD_NAME`
- `TEST_MASTERCARD_NUMBER`, `TEST_GIFT_CARD_CODE`

Set only the credentials and test data required by your scenarios. Never put
secret values in the workflow file or commit them to the repository.

## After changing code

```bash
# Run typecheck, lint, and formatting checks
npm run check

# Run a specific test after adding or changing it
npm test -- tests/smoke/name-of-your-test.spec.ts
```

The pre-commit hook also formats and lints staged files, then runs the type-check.

### Tagging tests

Purchase and user-journey tests have the `@smoke` tag and a scenario-specific
tag. The homepage test is a test-harness sanity check, tagged `@sanity` and
`@homepage`. Tags are defined using Playwright's test options; see the specs for
examples. Use `--grep <tag>` to run tests matching a tag and `--grep-invert <tag>`
to exclude matching tests. Tests without tags can still be selected by title or
file path.

## Test Coverage

| Test                           | Journey                                                                                 |
| ------------------------------ | --------------------------------------------------------------------------------------- |
| `registered-customer-purchase` | Login → PLP → PDP → Size → Store Availability → Add to Bag → Checkout → Payment → Order |
| `digital-gift-card-purchase`   | Digital GC PDP → Recipient Details → Checkout → Payment                                 |
| `gift-card-redemption`         | Product → Checkout → Apply GC → (if balance) Card Payment                               |
| `physical-gift-card-purchase`  | Physical GC PDP → Checkout → Payment                                                    |
| `click-and-collect-purchase`   | PDP → Store Availability → Select Store → Checkout → Payment → Order                    |

## What I Will Not Do

| I will not                     | Why                                            |
| ------------------------------ | ---------------------------------------------- |
| Group fields into one method   | Hides which field fails                        |
| Name methods for outcomes      | Methods click buttons; tests assert navigation |
| Put assertions in page methods | Hides what test verifies                       |
| Nest page methods              | Steps disappear from test view                 |
| Create flow files              | Atomic steps stay visible in tests             |

See [ARCHITECTURE.md](./ARCHITECTURE.md) § "What I Will Not Do" for full reasoning.

## For AI Agents

Read [AGENTS.md](./AGENTS.md) before making changes.
