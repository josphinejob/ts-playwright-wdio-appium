Native screen objects live here. Keep locators private and expose one user
action per method. Define fixed WDIO/Appium element locators as private getters
that return `browser.$(...)`; every access creates a fresh lookup rather than
reusing an element resolved before the screen changed. Keep parameterized
selector searches in focused helpers when a fixed getter cannot represent the
locator. The account, login, and home screen accessibility IDs are
currently marked placeholders; replace them with IDs verified on Android and
iOS before running the native test. Split platform-specific screen
implementations only when their behavior differs.

`splash-screen.ts` waits for the verified splash marker to disappear; replace
its placeholder before running the suite. `system-alert-screen.ts` owns native
permission-alert selectors and accepts only explicit permission-grant buttons.
The polling operation is in `mobile/helpers/system-alerts.ts`; unknown iOS
alerts and Android denial-only prompts fail instead of being accepted
indiscriminately.

Use `base-screen.ts` only for behavior genuinely shared across screens. It
provides shared text actions and a page-source diagnostic used by the starter
smoke test. Click actions re-resolve matching elements while waiting for a
present, enabled, interactable target, and retry transient stale/interception
failures up to three times. On iOS, interactability uses presence, enabled
state, and a minimum element height instead of relying on XCUITest's
unreliable visibility report; Android also requires the element to be displayed.
`tapAtOffset()` taps a proportional point within an element for composite
controls whose responsive area is not at the center. Actions do not repeat
after Appium reports success: only the test knows the expected app state, and
an unconditional second action could duplicate it. Verify the resulting state
in the test body. `clickOnTopMostElementWithText()` chooses the interactable
match with the smallest screen Y coordinate. Keep screen-specific locators and
actions in their screen classes.

For Android/iOS CI run instructions, see the [mobile guide](../README.md).
