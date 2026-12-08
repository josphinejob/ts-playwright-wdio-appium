/**
 * Example test data for a storefront.
 * Replace these values with data for the application under test.
 */

export const STABLE_URLS = {
  home: '/',
  menu: '/menu',
  productList: '/men',
  product: '/product',
  bag: '/bag',
  checkout: '/checkout',
} as const;

export const SEARCH_QUERIES = {
  nike: 'Nike',
  adidas: 'Adidas',
  jordan: 'Jordan',
  running: 'Running',
} as const;

export const CATEGORIES = {
  mens: "Men's",
  womens: "Women's",
  kids: 'Kids',
  footwear: 'Footwear',
  apparel: 'Apparel',
} as const;