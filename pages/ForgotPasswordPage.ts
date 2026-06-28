import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class ForgotPasswordPage extends BasePage {
  readonly emailInput: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.locator('#email');
  }

  async open(): Promise<void> {
    await this.goto('/forgot-password');
  }

  async fillEmail(email: string): Promise<void> {
    await this.emailInput.fill(email);
  }

  async isEmailValid(): Promise<boolean> {
    return this.emailInput.evaluate(
      (el) => (el as HTMLInputElement).validity.valid,
    );
  }
}
