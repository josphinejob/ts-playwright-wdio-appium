# Web Automation

Web tests use Playwright Test with TypeScript. Web-specific code lives here:

- `pages/` — page objects, private locators, and one method per user action.
- `fixtures/` — browser test setup and authentication.
- `helpers/` — web-specific compound interactions.
- `test-data/` — typed data used by web scenarios.
- `tests/` — Playwright specs, organized by suite.
- `playwright.config.ts` — browser projects and reporters.

## Local setup

From the repository root:

```bash
npm ci
cp .env.example .env
npm run install:browsers
```

Set `BASE_URL` in `.env`. Add only the credentials and test data required by
the scenarios you intend to run. Never commit `.env` or real credentials.

## API-driven test setup

The shared `createApiClient()` in `shared/api/api-client.ts` makes JSON GET and
POST requests and can be used from either Playwright or WebdriverIO tests. For the
API-backed full-coverage gift-card test, configure these values in `.env`:

- `API_BASE_URL` — the API service's base URL.
- `GIFT_CARD_API_PATH` — the gift-card endpoint path, relative to
  `API_BASE_URL`.
- `API_TOKEN` — optional Bearer token, sent only when configured.

The endpoint should return a JSON object matching the existing
`GiftCardCode` shape (`code` and `balance`). The test fetches the card before
starting the UI journey and enters `code` at checkout. This repository does not
provide a verified API URL or endpoint, so supply the values for your service;
the API-backed test will fail with a configuration error until they are set.
Keep tokens in ignored local environment files or CI secrets, never in source.

The client can also be called directly in another test:

```typescript
const data = await createApiClient().get<MyResponseType>('verified/route');
```

See [ARCHITECTURE.md](../ARCHITECTURE.md#8-api-data-setup) for the shared
client's design and usage.

### Worker-scoped authentication and API data

The opt-in fixtures exported from `web/fixtures/index.ts` are:

- `workerAuth` signs in through the app login page once per worker using
  `TEST_EMAIL` and `TEST_PASSWORD`, then supplies a copy of the captured
  Playwright storage state to each test context. The homepage example confirms
  that neither a sign-in link nor a sign-in button remains visible.
- `workerApi` requests one Auth0 machine-to-machine `client_credentials` token
  per worker. `workerApi.createId(label)` produces namespaced identifiers;
  `workerApi.create(path, label, payloadBuilder)` POSTs data containing an ID
  from that namespace.
- `workerAuthApi` composes the authenticated browser and API worker fixtures.

The two examples are in `web/tests/smoke/worker-api-fixtures.spec.ts`. The cart
example uses a test-scoped `seededBag` fixture: it seeds a worker-unique cart
linked to the logged-in user's email, then opens the bag before the test body.
The cart route, request fields, product ID, and product name are placeholders:
configure `WORKER_CART_SEED_PATH`, `WORKER_CART_PRODUCT_ID`, and
`WORKER_CART_PRODUCT_NAME`, then adapt `workerCartData.buildSeedPayload()` to
the verified API contract. The endpoint must return JSON and associate the
created cart with the browser user. Cleanup is service-specific and is not
assumed.

For the API fixture, configure `AUTH0_ISSUER_URL`, `AUTH0_AUDIENCE`,
`AUTH0_CLIENT_ID`, `AUTH0_CLIENT_SECRET`, and `API_BASE_URL`. The Auth0
application must be authorized for the client-credentials grant and have
permissions for that API audience. Store the secret in an ignored local `.env`
or a CI secret. The machine token authenticates API setup only; browser login
uses the application UI and the configured test user.

Both fixtures work locally and in CI. API IDs include `TEST_RUN_ID` and
Playwright's `workerInfo.workerIndex`; see the section above for separate
invocations/shards and worker-count guidance. `workerAuth` reuses the same
configured user across workers. If the application has shared per-user state
(for example, only one active cart), use distinct accounts or serialize those
tests.

Run the examples after configuring the required values:

```bash
npm test -- web/tests/smoke/worker-api-fixtures.spec.ts --project=chromium
```

## Browser projects

| Project         | Browser/device profile |
| --------------- | ---------------------- |
| `chromium`      | Desktop Chrome         |
| `firefox`       | Desktop Firefox        |
| `webkit`        | Desktop Safari/WebKit  |
| `mobile-chrome` | Pixel 5 viewport       |
| `mobile-safari` | iPhone 12 viewport     |

The mobile projects emulate browser viewports; they do not automate native
apps. The optional Microsoft Edge project is commented out in the Playwright
config.

## Run tests

```bash
# All configured browser projects
npm test

# One browser project
npm run test:chromium

# One spec
npm test -- web/tests/smoke/registered-customer-purchase.spec.ts

# The API-backed full-coverage gift-card test, in Chromium
npm test -- web/tests/smoke/gift-card-redemption.spec.ts --project=chromium --grep "apply gift card with full coverage"

# Sanity tests
npm run test:sanity

# Playwright HTML report
npm run report

# Smoke-tagged tests
npm run test:smoke

# Regional environment files
npm run test:au
npm run test:nz
```

For isolated targets, copy `.env.example` to `.env.env1` and `.env.env2`, set
each `BASE_URL` and its required credentials, then run `npm run test:env1` or
`npm run test:env2`. The regional scripts load `.env.au` and `.env.nz`.
Environment files are ignored by Git.

## CI

The GitHub Actions workflow [playwright.yml](../.github/workflows/playwright.yml)
runs on pushes and pull requests targeting `main` or `master`. To run it
manually, open the repository's **Actions** tab, select **Playwright Tests**,
and choose **Run workflow**.

Configure these repository Actions secrets as needed by the tests:

- `BASE_URL` (required)
- `API_BASE_URL`, `API_TOKEN`, `GIFT_CARD_API_PATH` for the API-backed gift-card test
- `AUTH0_ISSUER_URL`, `AUTH0_AUDIENCE`, `AUTH0_CLIENT_ID`,
  `AUTH0_CLIENT_SECRET` for tests requesting `workerApi`
- `WORKER_CART_SEED_PATH`, `WORKER_CART_PRODUCT_ID`,
  `WORKER_CART_PRODUCT_NAME` for the worker API cart example
- `SITE_PASSWORD`, `TEST_EMAIL`, `TEST_PASSWORD`
- `TEST_CARD_NUMBER`, `TEST_CARD_EXPIRY`, `TEST_CARD_CVV`, `TEST_CARD_NAME`
- `TEST_MASTERCARD_NUMBER`, `TEST_GIFT_CARD_CODE`

The workflow type-checks both projects, runs lint and formatting checks, runs
the Playwright suite, and uploads reports for private repositories.

## Adding or changing tests

Follow the conventions in [ARCHITECTURE.md](../ARCHITECTURE.md): keep locators
in page classes, show each action in the test body, and keep assertions in the
test. Run `npm run check` and the affected spec before submitting changes.

Purchase scenarios use `@smoke` plus a scenario tag; the homepage harness check
uses `@sanity` and `@homepage`. Use Playwright's `--grep` and `--grep-invert`
options to select tags. Specs are organized under `tests/smoke/`.

Current smoke coverage:

| Spec                           | Journey summary                                       |
| ------------------------------ | ----------------------------------------------------- |
| `registered-customer-purchase` | Login, product selection, checkout, and order         |
| `digital-gift-card-purchase`   | Gift card recipient details and checkout              |
| `gift-card-redemption`         | Apply a gift card with or without a remaining balance |
| `physical-gift-card-purchase`  | Physical gift card checkout                           |
| `click-and-collect-purchase`   | Store selection and click-and-collect checkout        |
