import { test, expect } from '@playwright/test';
import { CheckboxesPage } from '../pages/CheckboxesPage';

test.describe('Checkboxes', () => {
  let checkboxes: CheckboxesPage;

  test.beforeEach(async ({ page }) => {
    checkboxes = new CheckboxesPage(page);
    await checkboxes.open();
  });

  test('Дефолтное состояние: первый снят, второй отмечен [вне ТЗ]', async () => {
    await expect(checkboxes.checkbox1).not.toBeChecked();
    await expect(checkboxes.checkbox2).toBeChecked();
  });

  test('Активация: выбор снятого чекбокса', async () => {
    await checkboxes.checkbox1.check();
    await expect(checkboxes.checkbox1).toBeChecked();
  });

  test('Деактивация: снятие выбора с отмеченного чекбокса', async () => {
    await checkboxes.checkbox2.uncheck();
    await expect(checkboxes.checkbox2).not.toBeChecked();
  });

  test('Переключение состояния нескольких чекбоксов', async () => {
    await checkboxes.checkbox1.check();
    await checkboxes.checkbox2.uncheck();

    await expect(checkboxes.checkbox1).toBeChecked();
    await expect(checkboxes.checkbox2).not.toBeChecked();
  });

  test('Состояние НЕ сохраняется после перезагрузки страницы', async ({ page }) => {
    await checkboxes.checkbox1.check();
    await checkboxes.checkbox2.uncheck();

    await page.reload();

    await expect(checkboxes.checkbox1).not.toBeChecked();
    await expect(checkboxes.checkbox2).toBeChecked();
  });
});
