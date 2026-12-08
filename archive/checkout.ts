/**
 * Locators for the checkout page.
 * 
 * WHY: Checkout flow — delivery details, payment, order confirmation.
 */

export const CHECKOUT_LOCATORS = {
  // Steps indicator
  stepsIndicator: '.checkout-steps, .steps',
  stepDelivery: '.step-delivery, .delivery-step',
  stepPayment: '.step-payment, .payment-step',
  stepReview: '.step-review, .review-step',

  // Delivery section
  deliverySection: '.delivery-section, .shipping-section',
  emailInput: 'input[name="email"], input[type="email"]',
  firstNameInput: 'input[name="firstName"], input[name="first_name"]',
  lastNameInput: 'input[name="lastName"], input[name="last_name"]',
  addressInput: 'input[name="address"], input[name="address1"]',
  cityInput: 'input[name="city"], input[name="town"]',
  stateSelect: 'select[name="state"], select[name="province"]',
  postcodeInput: 'input[name="postcode"], input[name="zip"]',
  phoneInput: 'input[name="phone"], input[type="tel"]',

  // Delivery method
  deliveryMethod: '.delivery-method, .shipping-method',
  standardDelivery: '.standard-delivery, .delivery-standard',
  expressDelivery: '.express-delivery, .delivery-express',
  deliveryOption: '.delivery-option, .shipping-option',

  // Payment section
  paymentSection: '.payment-section',
  cardNumberInput: 'input[name="cardNumber"], input[name="card-number"]',
  cardNameInput: 'input[name="cardName"], input[name="name_on_card"]',
  expiryInput: 'input[name="expiry"], input[name="expiryDate"]',
  cvvInput: 'input[name="cvv"], input[name="securityCode"]',

  // Order review
  orderReview: '.order-review, .review-section',
  reviewItems: '.review-items, .review-products',
  
  // Order total
  orderTotal: '.order-total, .total',
  totalItems: '.items-total, .subtotal',
  deliveryCost: '.delivery-cost, .shipping-cost',
  discount: '.discount, .savings',

  // CTA
  placeOrderButton: '.place-order, .submit-order, button:has-text("Place Order")',
  
  // Confirmation
  confirmationMessage: '.confirmation, .order-success, .thank-you',
  orderNumber: '.order-number, .confirmation-number',
} as const;