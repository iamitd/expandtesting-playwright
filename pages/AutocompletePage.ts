import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { delay } from '../settings';

export class AutocompletePage extends BasePage {
  readonly countryInput: Locator;
  readonly submitButton: Locator;
  readonly result: Locator;
  readonly suggestionList: Locator;

  constructor(page: Page) {
    super(page);
    this.countryInput = page.locator('#country');
    this.submitButton = page.getByRole('button', { name: /submit/i });
    this.result = page.locator('#result');
    this.suggestionList = page.locator('#countryautocomplete-list');
  }

  async open(): Promise<void> {
    await this.goto('/autocomplete');
  }

  async type(text: string): Promise<void> {
    await this.countryInput.click();
    await this.countryInput.pressSequentially(text, { delay });
  }

  suggestion(name: string): Locator {
    return this.suggestionList.locator('div', { hasText: name });
  }

  async selectSuggestion(name: string): Promise<void> {
    await this.suggestion(name).click();
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }
}
