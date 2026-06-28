import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class KeyPressesPage extends BasePage {
  readonly result: Locator;

  constructor(page: Page) {
    super(page);
    this.result = page.locator('#result');
  }

  async open(): Promise<void> {
    await this.goto('/key-presses');
  }

  async pressKey(key: string): Promise<void> {
    await this.page.keyboard.press(key);
  }
}
