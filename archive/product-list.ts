/**
 * Locators for the product list page (PLP).
 * 
 * WHY: PLP shows products from menu or search. Key elements: grid, filters, sort, pagination.
 */

export const PRODUCT_LIST_LOCATORS = {
  // Page structure
  pageTitle: 'h1, [data-testid="page-title"]',
  breadcrumb: '.breadcrumb, [aria-label="Breadcrumb"]',

  // Product grid
  productGrid: '.product-grid, .products, [data-testid="product-grid"]',
  productCard: '.product-card, .product-item, [data-product-id]',
  productImage: '.product-image img, .product-card img',
  productName: '.product-name, .product-title, h3',
  productBrand: '.product-brand, .brand-name',
  productPrice: '.product-price, .price, [data-price]',
  originalPrice: '.original-price, .was-price, .price-was',
  salePrice: '.sale-price, .sale, .price-sale',

  // Quick actions
  quickAdd: '.quick-add, .quick-add-button',
  wishlistButton: '.wishlist, .add-to-wishlist',

  // Filters
  filterSection: '.filters, .filter-section, [data-testid="filters"]',
  filterCategory: '.filter-category, .filter-group',
  filterOption: '.filter-option, .filter-value',
  filterApply: '.apply-filters, .filter-apply',
  filterClear: '.clear-filters, .filter-clear',
  activeFilters: '.active-filters, .filters-active',

  // Sort
  sortDropdown: '.sort-dropdown, .sort-by, select[name="sort"]',
  sortOption: '.sort-option, option[value]',

  // Pagination
  pagination: '.pagination, .pages',
  nextButton: '.next, .pagination-next, a[rel="next"]',
  prevButton: '.prev, .pagination-prev, a[rel="prev"]',
  pageNumber: '.page-number, .pagination-page',

  // Results count
  resultsCount: '.results-count, .product-count',
  
  // Empty state
  noResults: '.no-results, .empty-state, .products-empty',
} as const;