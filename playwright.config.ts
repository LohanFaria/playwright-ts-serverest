import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['allure-playwright', { detail: true, outputFolder: 'allure-results', suiteTitle: false }],
  ],
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testMatch: '**/ui/**/*.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://front.serverest.dev',
      },
    },
    // Cross-browser — descomente para habilitar
    // {
    //   name: 'firefox',
    //   testMatch: '**/ui/**/*.spec.ts',
    //   use: {
    //     ...devices['Desktop Firefox'],
    //     baseURL: 'https://front.serverest.dev',
    //   },
    // },
    // {
    //   name: 'webkit',
    //   testMatch: '**/ui/**/*.spec.ts',
    //   use: {
    //     ...devices['Desktop Safari'],
    //     baseURL: 'https://front.serverest.dev',
    //   },
    // },
    {
      name: 'api',
      testMatch: '**/api/**/*.spec.ts',
      use: {
        baseURL: 'https://serverest.dev',
        extraHTTPHeaders: {
          'Content-Type': 'application/json',
        },
      },
    },
  ],
});
