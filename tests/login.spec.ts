import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { validUser, invalidUser } from '../test-data/credentials';

test.describe('Login', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.open();
  });

  test('Позитив: успешный вход с валидными учётными данными', async ({ page }) => {
    await loginPage.login(validUser.username, validUser.password);

    await expect(page).toHaveURL(/\/secure/);
    await expect(loginPage.flashAlert).toContainText(/logged into a secure area/i);
    await expect(loginPage.logoutButton).toBeVisible();
  });

  test('Негатив: невалидный логин + валидный пароль', async ({ page }) => {
    await loginPage.login(invalidUser.username, validUser.password);

    await expect(page).toHaveURL(/\/login/);
    await expect(loginPage.flashAlert).toContainText(/invalid/i);
  });

  test('Негатив: валидный логин + невалидный пароль', async ({ page }) => {
    await loginPage.login(validUser.username, invalidUser.password);

    await expect(page).toHaveURL(/\/login/);
    await expect(loginPage.flashAlert).toContainText(/invalid/i);
  });

  test('Негатив: пустые поля логина и пароля', async () => {
    await loginPage.login('', '');

    await expect(loginPage.flashAlert).toBeVisible();
    await expect(loginPage.flashAlert).toContainText(/invalid/i);
  });
});
