# Architecture Change Log

## 2025-01-15: Page Object Model with Atomic Steps

### Context

After reasoning through the design for a framework that will grow to include both smoke and regression tests, with human maintainers and feature-flagged UI behavior, the architecture has been redesigned from a minimal locator-only approach to a full Page Object Model.

### Key Changes

#### 1. Locators Now Live in Page Classes

**Before:**
- Separate `locators/` folder with exported const objects
- Page classes imported locators from locator files
- Locators were shared across files

**After:**
- Locators defined as private fields in each page class
- Co-located with the methods that use them
- One file to open when debugging page-specific issues

**Reason:**
Most locators never leave the page they belong to. Co-location reduces navigation between files and provides better encapsulation.

#### 2. Page Methods: One Action Each

**Before:**
- Minimal base-page with only navigation and scroll
- Tests called Playwright methods directly
- No page methods for user actions

**After:**
- Each page class has one method per user action
- Methods named for what they *do*, not expected outcomes
- `clickCheckoutButton()` not `gotoCheckout()`

**Reason:**
Page methods provide an interception point for conditional UI behavior (feature flags, alerts, A/B variants). The conditional lives once in the page method. Tests stay clean.

#### 3. No Flow Files - Atomic Steps in Tests

**Before:**
- Planned `flows/` folder for multi-step sequences
- Tests would call flows to hide repeated sequences

**After:**
- No `flows/` folder
- Tests call page methods one action at a time
- Each step visible in test body
- Repeated sequences go in `beforeEach`, not flow files

**Reason:**
Test body reflects the full user journey. A test that looks long is documentation. Shortening it by hiding steps makes coverage invisible.

#### 4. All Assertions in Test Body

**Rule:**
Page methods perform actions. Tests verify outcomes.

**Example:**
```typescript
// Page method - action only
async clickCheckoutButton(): Promise<void> {
  await this.page.locator(this.checkoutButton).click();
}

// Test - action + assertion
await cart.clickCheckoutButton();
await expect(page).toHaveURL(/checkout/);
```

**Reason:**
- Test reader sees what is being verified
- Failures point to test, not page class
- Methods can be reused where different outcomes expected

#### 5. Base Page Contains Conditional Behavior

**Added to base-page:**
- `dismissAlertIfPresent()` - handles feature-flagged alerts
- Other cross-cutting conditional behavior

**Reason:**
When a feature flag triggers an alert mid-flow, the page method can call a base page method. One change, zero test edits.

### Files Changed

#### Documentation
- `ARCHITECTURE.md` - rewritten with new philosophy and "What I Will Not Do" section
- `README.md` - updated with new structure and design principles
- `AGENTS.md` - new rules for AI agents
- `.env.example` - updated with test site URL and credential placeholders

#### Code
- `pages/base-page.ts` - added conditional behavior methods
- `pages/home-page.ts` - moved locators in, added action methods
- `pages/product-list-page.ts` - moved locators in, added action methods
- `locators/*.ts` - moved to `archive/` (marked for deletion)

#### Project Tracking
- `projects/retail-automation/context.md` - updated decisions
- `projects/retail-automation/todo.md` - updated status

### Design Principles (Captured)

#### What I Will Not Do

| I will not | Why not |
|------------|---------|
| Group multiple field inputs into one method | Each field can fail independently |
| Name methods for outcomes | Methods click buttons; tests assert outcomes |
| Put assertions in page methods | Hides what test verifies |
| Nest page methods | Steps disappear from test view |
| Compress sequences to shorten tests | Test length reflects coverage depth |
| Create flow files | Atomic steps stay visible |

### Remaining Work

1. Update remaining page classes to new pattern:
   - `pages/product-description-page.ts`
   - `pages/bag-page.ts`
   - Create `pages/checkout-page.ts`
   - Create `pages/order-confirmation-page.ts`

2. Create fixtures:
   - `fixtures/site-access.ts` (test-site password protection)
   - `fixtures/auth.ts` (user login)

3. Create test data:
   - `test-data/users.ts`
   - `test-data/payment-cards.ts`
   - `test-data/stores.ts`
   - `test-data/gift-cards.ts`

4. Write 5 smoke tests with atomic steps

5. Delete archived locator files once migration complete

### Test Site Information

**URL:** <your-test-url>

**Password Protection Flow:**
1. URL automatically redirects to `/password`
2. Click "Enter password to login" link
3. Enter site password (from `SITE_PASSWORD` env var)
4. Redirected to main test site
5. Click login, enter user credentials
6. Proceed with test flow

**Environment Variables Required:**
- `BASE_URL` - test site URL
- `SITE_PASSWORD` - password for a protected test site
- `TEST_EMAIL` - test user email
- `TEST_PASSWORD` - test user password

### Philosophy

This architecture prioritizes **control over UI changes**. When UI behavior changes between actions due to feature flags or A/B tests, page methods absorb the change without touching every test.

The design is optimized for:
- Scaled regression suite
- Human maintainers reading tests
- AI agents maintaining tests
- UI that changes based on runtime conditions

The alternative (atomic steps calling locators directly) works well for smoke-only suites on stable surfaces. This project has regression in scope and conditional UI behavior, so the page layer earns its cost.
