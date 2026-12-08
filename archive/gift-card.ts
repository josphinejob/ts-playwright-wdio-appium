/**
 * Gift card locators for the storefront.
 */

export const GIFT_CARD_LOCATORS = {
  // Product page
  GIFT_CARD_PRODUCT_TITLE: 'h1, [data-testid="product-title"]',
  DIGITAL_TAB: 'button[name="digital"], [data-testid="digital-tab"]',
  PHYSICAL_TAB: 'button[name="physical"], [data-testid="physical-tab"]',
  
  // Amount selection
  AMOUNT_OPTION: '[data-testid="amount-option"], .amount-option',
  CUSTOM_AMOUNT_INPUT: 'input[name="amount"], input[placeholder*="amount"]',
  
  // Recipient form
  RECIPIENT_EMAIL: 'input[name="recipientEmail"], input[id*="recipient-email"]',
  RECIPIENT_NAME: 'input[name="recipientName"], input[id*="recipient-name"]',
  SENDER_NAME: 'input[name="senderName"], input[id*="sender-name"]',
  MESSAGE: 'textarea[name="message"], textarea[id*="message"]',
  
  // Checkout
  GIFT_CARD_INPUT: 'input[name="giftCardCode"], input[placeholder*="gift card"]',
  APPLY_BUTTON: 'button:has-text("Apply")',
  
  // Order confirmation
  GIFT_CARD_SECTION: '[data-testid="gift-card-details"], .gift-card-details',
} as const;