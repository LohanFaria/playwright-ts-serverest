import { test, expect } from '../../utils/fixtures';
import { VALID_ADMIN, INVALID_USER } from '../../utils/test-data';

test.describe('UI - Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('deve efetuar login com credenciais válidas', async ({ loginPage, page }) => {
    await loginPage.login(VALID_ADMIN.email, VALID_ADMIN.password);
    await expect(page).toHaveURL(/\/(home|admin\/home)/);
  });

  test('deve exibir erro com credenciais inválidas', async ({ loginPage, page }) => {
    await loginPage.login(INVALID_USER.email, INVALID_USER.password);
    const errorMessage = await loginPage.getErrorMessage();
    expect(errorMessage.trim().length).toBeGreaterThan(0);
    await expect(page).toHaveURL(/login/);
  });

  test('deve bloquear envio com email vazio', async ({ loginPage, page }) => {
    await loginPage.passwordInput.fill(VALID_ADMIN.password);
    await loginPage.submitButton.click();
    await expect(page).toHaveURL(/login/);
  });

  test('deve bloquear envio com senha vazia', async ({ loginPage, page }) => {
    await loginPage.emailInput.fill(VALID_ADMIN.email);
    await loginPage.submitButton.click();
    await expect(page).toHaveURL(/login/);
  });

  test('deve bloquear envio com campos vazios', async ({ loginPage, page }) => {
    await loginPage.submitButton.click();
    await expect(page).toHaveURL(/login/);
  });

  test('deve redirecionar para página correta após login de admin', async ({ loginPage, page }) => {
    await loginPage.login(VALID_ADMIN.email, VALID_ADMIN.password);
    await page.waitForURL(/\/(home|admin\/home)/, { timeout: 15000 });
    expect(page.url()).toMatch(/\/(home|admin\/home)/);
  });
});
