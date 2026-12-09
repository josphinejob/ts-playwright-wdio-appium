import { browser } from '@wdio/globals';

const MAX_CLICK_ATTEMPTS = 3;
const MIN_INTERACTABLE_IOS_ELEMENT_HEIGHT = 10;

export abstract class BaseScreen {
  /** Closes the native keyboard when it is open. */
  async closeKeyboard(): Promise<void> {
    if (await browser.isKeyboardShown()) {
      await browser.hideKeyboard();
    }
  }

  /** Uses the platform's native back navigation. */
  async goBack(): Promise<void> {
    await browser.back();
  }

  /** Clicks the first interactable native element labeled as a back control. */
  async clickBackButton(): Promise<void> {
    await this.clickWhenReady('back button', () =>
      this.findFirstInteractableElement(this.accessibilityLabelSelectors('back')),
    );
  }

  /** Clicks the first interactable native element labeled as an arrow. */
  async clickFirstVisibleArrow(): Promise<void> {
    await this.clickWhenReady('arrow', () =>
      this.findFirstInteractableElement(this.accessibilityLabelSelectors('arrow')),
    );
  }

  /** Clicks the first interactable native element labeled as a chevron. */
  async clickFirstVisibleChevron(): Promise<void> {
    await this.clickWhenReady('chevron', () =>
      this.findFirstInteractableElement(this.accessibilityLabelSelectors('chevron')),
    );
  }

  /** Clicks the first interactable native button labeled "Close". */
  async clickCloseButton(): Promise<void> {
    await this.clickButtonWithLabel('Close');
  }

  /** Clicks the first interactable native button labeled "OK". */
  async clickOkButton(): Promise<void> {
    await this.clickButtonWithLabel('OK');
  }

  /** Clicks the first interactable native button labeled "Cancel". */
  async clickCancelButton(): Promise<void> {
    await this.clickButtonWithLabel('Cancel');
  }

  /** Clicks the first interactable native button labeled "Done". */
  async clickDoneButton(): Promise<void> {
    await this.clickButtonWithLabel('Done');
  }

  /** Clicks the first interactable native element matching the visible text. */
  async clickOnText(text: string): Promise<void> {
    await this.clickWhenReady(`text "${text}"`, () =>
      this.findFirstInteractableElement(this.textSelectors(text)),
    );
  }

  /** Clicks the first interactable native element matching an accessibility ID. */
  async clickOnAccessibilityId(accessibilityId: string): Promise<void> {
    await this.clickWhenReady(`accessibility ID "${accessibilityId}"`, () =>
      this.findFirstInteractableElement([`~${accessibilityId}`]),
    );
  }

  /** Clicks the highest interactable match for the visible text. */
  async clickOnTopMostElementWithText(text: string): Promise<void> {
    await this.clickWhenReady(`text "${text}"`, () =>
      this.findTopMostInteractableElement(this.textSelectors(text)),
    );
  }

  /** Clicks an interactable native button with the exact text. */
  async clickOnButtonWithText(text: string): Promise<void> {
    await this.clickButtonWithLabel(text);
  }

  /** Clicks an interactable native link with the exact text. */
  async clickOnLinkWithText(text: string): Promise<void> {
    const textLiteral = JSON.stringify(text);
    const selectors = browser.isIOS
      ? [
          `-ios predicate string:type == 'XCUIElementTypeLink' AND (label == ${textLiteral} OR name == ${textLiteral})`,
        ]
      : [
          `android=new UiSelector().text(${textLiteral}).clickable(true)`,
          `android=new UiSelector().description(${textLiteral}).clickable(true)`,
        ];

    await this.clickWhenReady(`text "${text}"`, () => this.findFirstInteractableElement(selectors));
  }

  /** Sets an input field's value using a native selector. */
  async fillInputField(selector: string, text: string): Promise<void> {
    await browser.$(selector).setValue(text);
  }

  /** Types a value one character at a time into a native input field. */
  async typeCharactersIntoInputField(selector: string, text: string): Promise<void> {
    for (const character of text) {
      await browser.$(selector).addValue(character);
    }
  }

  /** Returns the current native accessibility tree/page source. */
  async getPageSource(): Promise<string> {
    return browser.getPageSource();
  }

  /**
   * Taps a proportional point within an interactable element.
   *
   * Use an offset when only part of a composite control responds to taps.
   * Percentages range from 0 (left/top) to 1 (right/bottom).
   *
   * @throws RangeError if either percentage is outside the inclusive 0-1 range.
   */
  async tapAtOffset(selector: string, xPercent: number, yPercent: number): Promise<void> {
    this.validateTapPercent(xPercent, 'xPercent');
    this.validateTapPercent(yPercent, 'yPercent');

    await this.performWhenReady(
      `selector "${selector}"`,
      () => this.findFirstInteractableElement([selector]),
      async (element) => {
        const [{ x, y }, { width, height }] = await Promise.all([
          element.getLocation(),
          element.getSize(),
        ]);
        if (width <= 0 || height <= 0) {
          throw new Error(`Cannot tap native element with empty bounds: ${selector}`);
        }

        const tapX = x + Math.round((width - 1) * xPercent);
        const tapY = y + Math.round((height - 1) * yPercent);
        await browser.performActions([
          {
            type: 'pointer',
            id: 'finger',
            parameters: { pointerType: 'touch' },
            actions: [
              { type: 'pointerMove', duration: 0, x: tapX, y: tapY },
              { type: 'pointerDown', button: 0 },
              { type: 'pointerUp', button: 0 },
            ],
          },
        ]);
      },
    );
  }

  /** Builds platform-specific native selectors for an exact text match. */
  private textSelectors(text: string): string[] {
    const textLiteral = JSON.stringify(text);
    return browser.isIOS
      ? [`-ios predicate string:label == ${textLiteral} OR name == ${textLiteral}`]
      : [`android=new UiSelector().text(${textLiteral})`, `~${text}`];
  }

  private async clickButtonWithLabel(label: string): Promise<void> {
    const textLiteral = JSON.stringify(label);
    const selector = browser.isIOS
      ? `-ios predicate string:type == 'XCUIElementTypeButton' AND (label == ${textLiteral} OR name == ${textLiteral})`
      : `android=new UiSelector().className("android.widget.Button").text(${textLiteral})`;
    await this.clickWhenReady(`button "${label}"`, () =>
      this.findFirstInteractableElement([selector]),
    );
  }

  /** Builds platform-specific selectors for controls with matching labels. */
  private accessibilityLabelSelectors(label: string): string[] {
    const labelLiteral = JSON.stringify(label);
    // Native icons need accessible labels; their visual shape is not a stable selector.
    return browser.isIOS
      ? [
          `-ios predicate string:label CONTAINS[c] ${labelLiteral} OR name CONTAINS[c] ${labelLiteral}`,
        ]
      : [
          `android=new UiSelector().descriptionMatches("(?i).*${label}.*")`,
          `android=new UiSelector().textMatches("(?i).*${label}.*")`,
          `~${label}`,
        ];
  }

  /**
   * Returns the first present, enabled match that is interactable on the
   * current platform.
   */
  private async findFirstInteractableElement(
    selectors: string[],
  ): Promise<WebdriverIO.Element | undefined> {
    for (const selector of selectors) {
      for (const element of await browser.$$(selector)) {
        if (await this.isInteractable(element)) {
          return element;
        }
      }
    }

    return undefined;
  }

  /** Returns the highest on-screen interactable match by its Y coordinate. */
  private async findTopMostInteractableElement(
    selectors: string[],
  ): Promise<WebdriverIO.Element | undefined> {
    let topMost: WebdriverIO.Element | undefined;
    let minY = Number.POSITIVE_INFINITY;

    for (const selector of selectors) {
      for (const element of await browser.$$(selector)) {
        if (await this.isInteractable(element)) {
          const { y } = await element.getLocation();
          if (y < minY) {
            minY = y;
            topMost = element;
          }
        }
      }
    }

    return topMost;
  }

  /**
   * Checks presence and enabled state, avoiding unreliable iOS visibility
   * reports by using a minimum element height instead.
   */
  private async isInteractable(element: WebdriverIO.Element): Promise<boolean> {
    if (!(await element.isExisting()) || !(await element.isEnabled())) {
      return false;
    }

    if (browser.isIOS) {
      const { height } = await element.getSize();
      return height >= MIN_INTERACTABLE_IOS_ELEMENT_HEIGHT;
    }

    return element.isDisplayed();
  }

  /** Validates that a tap coordinate percentage is finite and within 0-1. */
  private validateTapPercent(percent: number, name: string): void {
    if (!Number.isFinite(percent) || percent < 0 || percent > 1) {
      throw new RangeError(`${name} must be a finite number between 0 and 1`);
    }
  }

  /** Retries an interaction only when Appium reports a transient failure. */
  private async clickWhenReady(
    targetDescription: string,
    findElement: () => Promise<WebdriverIO.Element | undefined>,
  ): Promise<void> {
    await this.performWhenReady(targetDescription, findElement, (element) => element.click());
  }

  /**
   * Waits for a fresh interactable match and runs its action with bounded
   * retries for transient stale-element or interception failures.
   */
  private async performWhenReady(
    targetDescription: string,
    findElement: () => Promise<WebdriverIO.Element | undefined>,
    action: (element: WebdriverIO.Element) => Promise<unknown>,
  ): Promise<void> {
    for (let attempt = 1; attempt <= MAX_CLICK_ATTEMPTS; attempt += 1) {
      try {
        let element: WebdriverIO.Element | undefined;
        await browser.waitUntil(
          async () => {
            element = await findElement();
            return Boolean(element);
          },
          {
            timeout: browser.options.waitforTimeout ?? 3_000,
            interval: 250,
            timeoutMsg: `No present and interactable native element found for ${targetDescription}`,
          },
        );
        if (!element) {
          throw new Error(
            `No present and interactable native element found for ${targetDescription}`,
          );
        }
        await action(element);
        return;
      } catch (error) {
        if (!this.isTransientInteractionError(error)) {
          throw error;
        }
        if (attempt === MAX_CLICK_ATTEMPTS) {
          throw new Error(
            `Failed to interact with native element for ${targetDescription} after ${MAX_CLICK_ATTEMPTS} attempts`,
            { cause: error },
          );
        }
      }
    }
  }

  /** Identifies stale or intercepted interaction errors that may recover. */
  private isTransientInteractionError(error: unknown): error is Error {
    if (!(error instanceof Error)) {
      return false;
    }

    return /stale element reference|no such element|element click intercepted|element not interactable|not clickable|not attached to the page document/i.test(
      `${error.name}: ${error.message}`,
    );
  }
}
