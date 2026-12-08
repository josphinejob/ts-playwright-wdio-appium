/**
 * Common locators used across the storefront.
 * 
 * LOCATOR STRATEGY:
 * - Primary: data-test attributes (if available)
 * - Secondary: semantic CSS selectors with meaningful class/role names
 * - Fallback: structural selectors (tag + nth-of-type)
 * 
 * WHY: data-test attributes are stable contracts. Semantic selectors are 
 * readable and resist minor DOM changes. Structural selectors are last resort.
 * 
 * NOTE: These are best-effort placeholders. Run playwright-cli on a real 
 * browser (or bypass Cloudflare) to extract actual working locators.
 */

export const COMMON_LOCATORS = {
  // Header
  header: 'header',
  logo: 'a[href="/"]',
  searchIcon: 'button[aria-label*="Search"], .icon-search, [data-testid="search"]',
  searchInput: 'input[type="search"], input[name="q"], input[placeholder*="Search"]',
  bagIcon: 'a[href*="/bag"], button[aria-label*="Bag"], .bag-icon',
  accountIcon: 'a[href*="/account"], button[aria-label*="Account"]',

  // Menu
  menuButton: 'button[data-testid="menu"], .menu-toggle, button[aria-label="Menu"]',
  menuOverlay: '.menu-drawer, .mobile-menu, [role="dialog"]',
  menuClose: 'button[aria-label="Close"], .menu-close',

  // Navigation
  navLinks: 'nav a, .nav-link',
  mainNav: 'nav.main-nav, .site-nav',

  // Footer
  footer: 'footer',
  footerLinks: 'footer a, .footer-link',

  // Loading states
  loadingSpinner: '.loading, .spinner, [aria-busy="true"]',

  // Error states
  errorMessage: '.error, .error-message, [role="alert"]',
} as const;