# Archive

## Contents

This folder contains files from the previous architectural approach that are marked for deletion.

### Locator Files (moved from `locators/`)

These files contained separate locator definitions. Under the new architecture, locators are co-located in page classes as private fields.

**Files:**
- `bag.ts`
- `checkout.ts`
- `common.ts`
- `gift-card.ts`
- `home.ts`
- `product-description.ts`
- `product-list.ts`

**Why archived:**
Architectural decision on 2025-01-15 moved to Page Object Model with locators co-located in page classes. This provides better encapsulation and reduces files to open when debugging.

**Locators now live in:**
- `pages/home-page.ts` (private fields)
- `pages/product-list-page.ts` (private fields)
- `pages/product-description-page.ts` (private fields)
- `pages/bag-page.ts` (private fields)
- etc.

## Safe to Delete

These files can be deleted once all page classes have been migrated to the new pattern and tests are passing.
