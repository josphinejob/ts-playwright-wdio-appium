/**
 * Locators for the storefront homepage.
 * 
 * WHY: Homepage is the entry point — hero, featured categories, promotions.
 * These elements are consistent across the site.
 */

export const HOME_LOCATORS = {
  // Hero/Banner
  heroBanner: '.hero, .banner, [data-section="hero"]',
  heroTitle: '.hero-title, .banner-title, h1',
  heroCTA: '.hero-cta, .banner-cta, .cta-button',

  // Featured categories (Men, Women, Kids, etc.)
  categoryGrid: '.category-grid, .featured-categories',
  categoryTile: '.category-tile, .category-card, a[href*="/men"], a[href*="/women"]',
  categoryName: '.category-name, .category-title',

  // Trending/New arrivals
  trendingSection: '.trending, .new-arrivals',
  trendingProduct: '.trending-product, .product-card',

  // Promotions
  promoBanner: '.promo-banner, .sale-banner',
  promoText: '.promo-text, .sale-text',
} as const;