/**
 * Locators for the bag page.
 * 
 * WHY: Bag shows added items before checkout. A shopping bag is also commonly called a cart.
 */

export const BAG_LOCATORS = {
  // Page structure
  pageTitle: 'h1:has-text("Bag"), h1:has-text("Your Bag")',
  emptyBag: '.empty-bag, .bag-empty, .empty-cart',
  emptyMessage: '.empty-message, .empty-text',

  // Bag items
  bagItems: '.bag-item, .cart-item, .product-row',
  bagItemImage: '.bag-item-image, .item-image img',
  bagItemName: '.bag-item-name, .item-name, .product-name',
  bagItemBrand: '.bag-item-brand, .item-brand',
  bagItemPrice: '.bag-item-price, .item-price',
  bagItemSize: '.bag-item-size, .item-size, .size',
  bagItemColour: '.bag-item-colour, .item-colour, .colour',
  bagItemQuantity: '.bag-item-quantity, .item-qty',

  // Quantity controls
  quantityDecrease: '.qty-minus, .decrease, button:has-text("-")',
  quantityIncrease: '.qty-plus, .increase, button:has-text("+")',
  removeItem: '.remove-item, .remove, [aria-label="Remove"]',

  // Order summary
  orderSummary: '.order-summary, .summary, .totals',
  subtotal: '.subtotal, .sub-total, [data-subtotal]',
  delivery: '.delivery, .shipping, [data-delivery]',
  total: '.total, .grand-total, [data-total]',
  
  // CTAs
  checkoutButton: '.checkout-button, .checkout, a[href*="/checkout"], button:has-text("Checkout")',
  continueShopping: '.continue-shopping, a:has-text("Continue Shopping")',
  promoCode: '.promo-code, .discount-code, input[name="discount"]',
  applyPromo: '.apply-promo, .apply-discount',
} as const;