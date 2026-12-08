# Migration Notes - Architecture Redesign

## Status: Migration in Progress

### What Was Changed

✅ **Documentation Updated:**
- `ARCHITECTURE.md` - new philosophy with "What I Will Not Do"
- `README.md` - new structure and principles
- `AGENTS.md` - new agent rules
- `.env.example` - test site URL and credentials

✅ **Base Page Updated:**
- Added `dismissAlertIfPresent()` for conditional behavior
- Updated comments to reflect new philosophy

✅ **Page Classes Migrated:**
- Home, product list, product description, bag, checkout, login, gift card, store locator, and order confirmation pages

✅ **Locators Archived:**
- All files from `locators/` moved to `archive/`
- `archive/README.md` explains why

### What Still Needs Migration

#### Page Classes
- [x] `pages/product-description-page.ts`
- [x] `pages/bag-page.ts`
- [x] `pages/checkout-page.ts`
- [x] `pages/order-confirmation-page.ts`
- [x] `pages/login-page.ts`

#### Fixtures
- [x] `fixtures/site-access.ts` - handle test-site password page
- [x] `fixtures/auth.ts` - handle user login

#### Test Data
- [x] `test-data/users.ts`
- [x] `test-data/payment-cards.ts`
- [x] `test-data/stores.ts`
- [x] `test-data/gift-cards.ts`
- [x] `test-data/catalog.ts`

#### Tests (need rewriting)
All test files in `tests/smoke/` need updating to:
1. Use page classes instead of direct Playwright calls
2. Use new test site URL from env vars
3. Use atomic steps (one page method call per line)
4. Put all assertions in test body
5. Use fixtures for site-access and auth

**Test files to update:**
- [x] `tests/smoke/home.spec.ts`
- [x] `tests/smoke/registered-customer-purchase.spec.ts`
- [x] `tests/smoke/digital-gift-card-purchase.spec.ts`
- [x] `tests/smoke/gift-card-redemption.spec.ts`
- [x] `tests/smoke/physical-gift-card-purchase.spec.ts`
- [x] `tests/smoke/click-and-collect-purchase.spec.ts`

### Migration Pattern for Page Classes

**Before (old pattern):**
```typescript
import { BasePage } from './base-page';
import { PRODUCT_LIST_LOCATORS } from '../locators/product-list';

export class ProductListPage extends BasePage {
  async clickProduct(product: Locator): Promise<void> {
    await product.locator(PRODUCT_LIST_LOCATORS.productName).click();
  }
}
```

**After (new pattern):**
```typescript
import { BasePage } from './base-page';

export class ProductListPage extends BasePage {
  // Locators as private fields
  private productCard = '.product-card, [data-test="product-card"]';
  private productName = '.product-name, .product-title';
  
  // One method per action, named for what it does
  async clickProduct(productName: string): Promise<void> {
    const product = this.page.locator(this.productCard).filter({ hasText: productName });
    await product.first().click();
  }
}
```

### Migration Pattern for Tests

**Before (not written yet, but planned):**
```typescript
test('should purchase product', async ({ page }) => {
  await navigateAndAddProduct(page, 'Running Shoes');
  await completeCheckout(page);
});
```

**After (new pattern):**
```typescript
test('registered customer purchase', async ({ page }) => {
  const homePage = new HomePage(page);
  const plp = new ProductListPage(page);
  const pdp = new ProductDescriptionPage(page);
  const cart = new CartPage(page);
  
  // Atomic steps - each action visible
  await homePage.open();
  await homePage.clickCategory('Men');
  
  await plp.clickProduct('Running Shoes');
  
  await pdp.selectSize('UK 9');
  await pdp.clickAddToCart();
  
  // Assertions in test body
  await expect(page.locator('.cart-count')).toHaveText('1');
  
  await cart.open();
  await cart.clickCheckoutButton();
  
  await expect(page).toHaveURL(/checkout/);
});
```

### Test Site Access Pattern

**Test-site password flow (handled by fixture):**
```typescript
// fixtures/site-access.ts (needs creation)
import { test as base } from '@playwright/test';

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.goto(process.env.BASE_URL!);
    
    // Handle password page if present
    const passwordInput = page.locator('input[name="password"]');
    if (await passwordInput.isVisible({ timeout: 2000 })) {
      await passwordInput.fill(process.env.SITE_PASSWORD!);
      await page.locator('button[type="submit"]').click();
      await page.waitForURL(/^((?!password).)*$/); // Wait for redirect away from /password
    }
    
    await use(page);
  },
});
```

### Next Steps (In Order)

1. **Create fixtures first** - site-access and auth
2. **Migrate remaining page classes** - product-description, bag, checkout, order-confirmation
3. **Create test data files** - users, cards, stores, gift-cards
4. **Update all test files** - use new patterns
5. **Run tests** - verify against test site
6. **Delete archive folder** - once all tests passing

### Design Constraints Reminder

When updating files, follow these rules (from ARCHITECTURE.md):

| Do Not | Why Not |
|--------|---------|
| Group fields into one method | Each field fails independently |
| Name methods for outcomes (`gotoCheckout`) | Name for action (`clickCheckoutButton`) |
| Add assertions to page methods | Tests own verification |
| Nest page methods | Steps must stay visible |
| Create flow files | Use atomic steps in test body |

### Environment Setup

Create `.env` file:
```bash
cp .env.example .env
```

Fill in:
```
BASE_URL=<your-test-url>
SITE_PASSWORD=[get from user]
TEST_EMAIL=[get from user]
TEST_PASSWORD=[get from user]
```

### Archive

The `archive/` folder will be removed manually after review.
