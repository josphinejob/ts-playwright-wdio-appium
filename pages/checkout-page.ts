/**
 * CheckoutPage - Delivery details, payment, and order placement.
 *
 * Locators and action methods for checkout page.
 * One method per user action. No assertions.
 */

import { type Page } from '@playwright/test';
import { BasePage } from './base-page';

export class CheckoutPage extends BasePage {
  // Locators (private fields)
  private emailInput = 'input[name="email"], input[type="email"]';
  private firstNameInput = 'input[name="firstName"], input[name="first_name"]';
  private lastNameInput = 'input[name="lastName"], input[name="last_name"]';
  private addressInput = 'input[name="address"], input[name="address1"]';
  private cityInput = 'input[name="city"], input[name="town"]';
  private stateSelect = 'select[name="state"], select[name="province"]';
  private postcodeInput = 'input[name="postcode"], input[name="zip"]';
  private phoneInput = 'input[name="phone"], input[type="tel"]';
  private standardDeliveryOption = '.standard-delivery, .delivery-standard';
  private expressDeliveryOption = '.express-delivery, .delivery-express';
  private deliveryOption = '.delivery-option, .shipping-option';
  private cardNumberInput = 'input[name="cardNumber"], input[name="card-number"]';
  private cardNameInput = 'input[name="cardName"], input[name="name_on_card"]';
  private expiryInput = 'input[name="expiry"], input[name="expiryDate"]';
  private cvvInput = 'input[name="cvv"], input[name="securityCode"]';
  private placeOrderButton = '.place-order, .submit-order, button:has-text("Place Order")';
  private giftCardInput = 'input[name="giftCardCode"], input[placeholder*="gift card"]';
  private applyGiftCardButton = 'button:has-text("Apply")';

  constructor(page: Page) {
    super(page);
  }

  /**
   * Fill email field.
   * @param email - Email address
   */
  async fillEmail(email: string): Promise<void> {
    await this.page.locator(this.emailInput).fill(email);
  }

  /**
   * Fill first name field.
   * @param firstName - First name
   */
  async fillFirstName(firstName: string): Promise<void> {
    await this.page.locator(this.firstNameInput).fill(firstName);
  }

  /**
   * Fill last name field.
   * @param lastName - Last name
   */
  async fillLastName(lastName: string): Promise<void> {
    await this.page.locator(this.lastNameInput).fill(lastName);
  }

  /**
   * Fill address field.
   * @param address - Street address
   */
  async fillAddress(address: string): Promise<void> {
    await this.page.locator(this.addressInput).fill(address);
  }

  /**
   * Fill city field.
   * @param city - City name
   */
  async fillCity(city: string): Promise<void> {
    await this.page.locator(this.cityInput).fill(city);
  }

  /**
   * Select state from dropdown.
   * @param state - State/province code or name
   */
  async selectState(state: string): Promise<void> {
    await this.page.locator(this.stateSelect).selectOption(state);
  }

  /**
   * Fill postcode field.
   * @param postcode - Postcode/ZIP code
   */
  async fillPostcode(postcode: string): Promise<void> {
    await this.page.locator(this.postcodeInput).fill(postcode);
  }

  /**
   * Fill phone field.
   * @param phone - Phone number
   */
  async fillPhone(phone: string): Promise<void> {
    await this.page.locator(this.phoneInput).fill(phone);
  }

  /**
   * Click standard delivery option.
   */
  async clickStandardDelivery(): Promise<void> {
    await this.page.locator(this.standardDeliveryOption).click();
  }

  /**
   * Click express delivery option.
   */
  async clickExpressDelivery(): Promise<void> {
    await this.page.locator(this.expressDeliveryOption).click();
  }

  /**
   * Select a delivery option by text.
   * @param optionText - Delivery option text
   */
  async selectDeliveryOption(optionText: string): Promise<void> {
    await this.page.locator(this.deliveryOption).filter({ hasText: optionText }).click();
  }

  /**
   * Fill card number field.
   * @param cardNumber - Card number
   */
  async fillCardNumber(cardNumber: string): Promise<void> {
    await this.page.locator(this.cardNumberInput).fill(cardNumber);
  }

  /**
   * Fill cardholder name field.
   * @param name - Name on card
   */
  async fillCardName(name: string): Promise<void> {
    await this.page.locator(this.cardNameInput).fill(name);
  }

  /**
   * Fill expiry date field.
   * @param expiry - Expiry date (format depends on field)
   */
  async fillExpiry(expiry: string): Promise<void> {
    await this.page.locator(this.expiryInput).fill(expiry);
  }

  /**
   * Fill CVV field.
   * @param cvv - CVV code
   */
  async fillCVV(cvv: string): Promise<void> {
    await this.page.locator(this.cvvInput).fill(cvv);
  }

  /**
   * Fill gift card code.
   * @param code - Gift card code
   */
  async fillGiftCard(code: string): Promise<void> {
    await this.page.locator(this.giftCardInput).fill(code);
  }

  /**
   * Click apply gift card button.
   */
  async clickApplyGiftCard(): Promise<void> {
    await this.page.locator(this.applyGiftCardButton).click();
  }

  /**
   * Click place order button.
   */
  async clickPlaceOrder(): Promise<void> {
    await this.page.locator(this.placeOrderButton).click();
  }
}
