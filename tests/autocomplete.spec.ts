import { test, expect } from '@playwright/test';
import { AutocompletePage } from '../pages/AutocompletePage';

test.describe('Autocomplete', () => {
  let autocomplete: AutocompletePage;

  test.beforeEach(async ({ page }) => {
    autocomplete = new AutocompletePage(page);
    await autocomplete.open();
  });

  test('Поиск "Canada" и выбор варианта из выпадающего списка', async () => {
    await autocomplete.type('Canada');

    await expect(autocomplete.suggestion('Canada')).toBeVisible();

    await autocomplete.selectSuggestion('Canada');

    await expect(autocomplete.countryInput).toHaveValue('Canada');
  });

  test('Подтверждение выбора кнопкой Submit [вне ТЗ]', async () => {
    await autocomplete.type('Canada');
    await autocomplete.selectSuggestion('Canada');
    await autocomplete.submit();

    await expect(autocomplete.result).toHaveText('You selected: Canada');
  });
});
