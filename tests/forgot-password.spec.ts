import { test, expect } from '@playwright/test';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';

test.describe('Forgot Password — валидация email', () => {
  let forgotPage: ForgotPasswordPage;

  test.beforeEach(async ({ page }) => {
    forgotPage = new ForgotPasswordPage(page);
    await forgotPage.open();
  });

  test('Валидный email проходит валидацию', async () => {
    await forgotPage.fillEmail('test@example.com');
    expect(await forgotPage.isEmailValid()).toBe(true);
  });

  test('Email без символа @ не проходит валидацию', async () => {
    await forgotPage.fillEmail('testexample.com');
    expect(await forgotPage.isEmailValid()).toBe(false);
  });

  test('Email без доменной части не проходит валидацию', async () => {
    await forgotPage.fillEmail('test@');
    expect(await forgotPage.isEmailValid()).toBe(false);
  });

  test('Пустое поле не проходит валидацию (required)', async () => {
    await forgotPage.fillEmail('');
    expect(await forgotPage.isEmailValid()).toBe(false);
  });

  test('Email с пробелом не проходит валидацию', async () => {
    await forgotPage.fillEmail('test @example.com');
    expect(await forgotPage.isEmailValid()).toBe(false);
  });
});
