Add WebdriverIO/Mocha specs here. The homepage spec includes a `beforeEach`
that checks whether the login screen is displayed. If it is absent, setup
assumes a saved session, logs out, and then signs in with `TEST_EMAIL` and
`TEST_PASSWORD`. Its screen objects use clearly marked placeholder
accessibility IDs; replace them with IDs verified on the Android and iOS app
before running the test. Keep actions and assertions visible in each test, and
do not import Playwright pages, fixtures, or assertions into native tests.

For Android/iOS CI run instructions, see the [mobile guide](../README.md).

For service-provided setup data, call `createApiClient()` from
`../../shared/api/api-client` in the individual test and request the verified
route with `api.get<YourResponseType>(...)`. Set `API_BASE_URL` and, if
required, `API_TOKEN` in the local environment. See the
[API setup design](../../ARCHITECTURE.md#8-api-data-setup).
