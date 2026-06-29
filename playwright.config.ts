import { defineConfig, devices } from '@playwright/test';
import { delay, browser, headed } from './settings';

const allProjects = [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit', use: { ...devices['Desktop Safari'] } },
];

const chosen: string = browser;
const projects =
  chosen === 'all' ? allProjects : allProjects.filter((p) => p.name === chosen);

if (projects.length === 0) {
  throw new Error(
    `Неизвестный браузер "${chosen}" в settings.ts. Допустимо: chromium, firefox, webkit или all.`,
  );
}

const slow = headed && delay > 0;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 1 : headed ? 4 : undefined,
  timeout: slow ? 120_000 : 30_000,
  reporter: [['html', { open: 'never' }], ['./reporters/list-clean.ts']],
  use: {
    baseURL: 'https://practice.expandtesting.com',
    headless: !headed,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    launchOptions: { slowMo: slow ? delay : 0 },
    actionTimeout: slow ? 60_000 : 10_000,
    navigationTimeout: 30_000,
  },
  projects,
});
