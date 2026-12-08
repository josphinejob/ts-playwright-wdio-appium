/**
 * Locators for the product description page (PDP).
 * 
 * WHY: PDP shows single product details with option to add to bag.
 */

export const PDP_LOCATORS = {
  // Breadcrumb
  breadcrumb: '.breadcrumb, [aria-label="Breadcrumb"]',

  // Product media
  mainImage: '.product-image img, .main-image img, [data-image]',
  thumbnailList: '.thumbnails, .product-thumbnails',
  thumbnail: '.thumbnail, .thumb img',

  // Product info
  productTitle: 'h1, .product-title, [data-product-title]',
  productBrand: '.product-brand, .brand, [data-product-brand]',
  productPrice: '.product-price, .price, [data-price]',
  originalPrice: '.original-price, .was-price',
  salePrice: '.sale-price, .sale',
  
  // Description
  productDescription: '.product-description, .description, .product-details',
  accordionSection: '.accordion, .accordion-item',

  // Colour selection
  colourSelector: '.colour-selector, .color-swatches, [data-option="colour"]',
  colourOption: '.colour-option, .color-swatch, [data-colour]',
  selectedColour: '.colour-option.selected, .color-swatch.active',

  // Size selection
  sizeSelector: '.size-selector, .size-grid, [data-option="size"]',
  sizeOption: '.size-option, .size-button, [data-size]',
  selectedSize: '.size-option.selected, .size-button.active',
  sizeGuide: '.size-guide, .size-chart-link',
  sizeUnavailable: '.size-unavailable, .out-of-stock',

  // Stock status
  inStock: '.in-stock, .stock-available',
  lowStock: '.low-stock, .stock-low',
  outOfStock: '.out-of-stock, .stock-out',

  // Add to bag
  addToBagButton: '.add-to-bag, .add-to-cart, button:has-text("Add to Bag")',
  addedToBagMessage: '.added-message, .success-message, .bag-added',
  quantitySelector: '.quantity-selector, .qty-selector',
  quantityInput: 'input[name="quantity"], input[type="number"]',

  // Bag redirect
  viewBagButton: '.view-bag, .go-to-bag, a[href*="/bag"]',
  continueShopping: '.continue-shopping, a:has-text("Continue")',
} as const;