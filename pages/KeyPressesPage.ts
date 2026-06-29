import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class KeyPressesPage extends BasePage {
  readonly target: Locator;
  readonly result: Locator;

  constructor(page: Page) {
    super(page);
    this.target = page.locator('#target');
    this.result = page.locator('#result');
  }

  async open(): Promise<void> {
    await this.goto('/key-presses');
  }

  async pressKey(key: string): Promise<void> {
    // В WebKit Backspace на уровне страницы = «Назад» по истории; шлём в само поле.
    if (key === 'Backspace') {
      await this.target.press(key);
    } else {
      await this.page.keyboard.press(key);
    }
  }
}
