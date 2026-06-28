import { test, expect } from '@playwright/test';
import { InputsPage, InputsData } from '../pages/InputsPage';

const data: InputsData = {
  number: '12345',
  text: 'Hello QA Automation',
  password: 'P@ssw0rd!',
  date: '2026-06-22',
};

test.describe('Inputs', () => {
  let inputsPage: InputsPage;

  test.beforeEach(async ({ page }) => {
    inputsPage = new InputsPage(page);
    await inputsPage.open();
  });

  test('Заполнение всех полей различными типами данных', async () => {
    await inputsPage.fillAll(data);

    await expect(inputsPage.numberInput).toHaveValue(data.number);
    await expect(inputsPage.textInput).toHaveValue(data.text);
    await expect(inputsPage.passwordInput).toHaveValue(data.password);
    await expect(inputsPage.dateInput).toHaveValue(data.date);
  });

  test('Отображение введённых данных в блоке Output', async () => {
    await inputsPage.fillAll(data);
    await inputsPage.displayInputs();

    await expect(inputsPage.outputNumber).toHaveText(data.number);
    await expect(inputsPage.outputText).toHaveText(data.text);
    await expect(inputsPage.outputPassword).toHaveText(data.password);
    await expect(inputsPage.outputDate).toHaveText(data.date);
  });

  test('Очистка всех полей после заполнения', async () => {
    await inputsPage.fillAll(data);
    await inputsPage.clearInputs();

    await expect(inputsPage.numberInput).toHaveValue('');
    await expect(inputsPage.textInput).toHaveValue('');
    await expect(inputsPage.passwordInput).toHaveValue('');
    await expect(inputsPage.dateInput).toHaveValue('');
  });
});
