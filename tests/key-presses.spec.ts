import { test, expect } from '@playwright/test';
import { KeyPressesPage } from '../pages/KeyPressesPage';

const keys: { name: string; key: string; expected: string }[] = [
  { name: 'Escape', key: 'Escape', expected: 'You entered: ESCAPE' },
  { name: 'Control', key: 'Control', expected: 'You entered: CONTROL' },
  { name: 'Enter', key: 'Enter', expected: 'You entered: ENTER' },
  { name: 'Backspace', key: 'Backspace', expected: 'You entered: BACK_SPACE' },
  { name: 'Tab', key: 'Tab', expected: 'You entered: TAB' },
  { name: 'Shift', key: 'Shift', expected: 'You entered: SHIFT' },
  { name: 'Alt', key: 'Alt', expected: 'You entered: ALT' },
];

test.describe('Key Presses', () => {
  let keyPage: KeyPressesPage;

  test.beforeEach(async ({ page }) => {
    keyPage = new KeyPressesPage(page);
    await keyPage.open();
  });

  for (const { name, key, expected } of keys) {
    test(`Нажатие клавиши ${name} отображается в блоке Result`, async () => {
      await keyPage.pressKey(key);
      await expect(keyPage.result).toHaveText(expected);
    });
  }
});
