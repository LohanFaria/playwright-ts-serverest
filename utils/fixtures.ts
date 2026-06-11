import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';
import { ApiHelpers } from './api-helpers';
import { VALID_ADMIN } from './test-data';

interface CustomFixtures {
  loginPage: LoginPage;
  productsPage: ProductsPage;
  apiHelpers: ApiHelpers;
  authenticatedProductsPage: ProductsPage;
}

export const test = base.extend<CustomFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  productsPage: async ({ page }, use) => {
    await use(new ProductsPage(page));
  },

  apiHelpers: async ({ request }, use) => {
    await use(new ApiHelpers(request));
  },

  authenticatedProductsPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(VALID_ADMIN.email, VALID_ADMIN.password);
    await page.waitForURL(/\/(home|admin\/home)/, { timeout: 15000 });
    await use(new ProductsPage(page));
  },
});

export { expect } from '@playwright/test';
