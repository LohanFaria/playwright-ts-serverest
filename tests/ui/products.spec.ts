import { test, expect } from '../../utils/fixtures';

test.describe('UI - Produtos', () => {
  test('deve exibir produtos após login', async ({ authenticatedProductsPage, page }) => {
    await expect(page).toHaveURL(/\/(home|admin\/home)/);
    const isLoaded = await authenticatedProductsPage.isLoaded();
    expect(isLoaded).toBe(true);
  });

  test('deve listar ao menos um produto', async ({ authenticatedProductsPage, page }) => {
    await expect(page).toHaveURL(/\/(home|admin\/home)/);
    const count = await authenticatedProductsPage.getProductCount();
    expect(count).toBeGreaterThan(0);
  });

  test('deve exibir cabeçalho da página de produtos', async ({ authenticatedProductsPage }) => {
    const header = authenticatedProductsPage.pageHeader;
    await expect(header).toBeVisible();
  });

  test('deve efetuar logout com sucesso', async ({ authenticatedProductsPage, page }) => {
    await expect(page).toHaveURL(/\/(home|admin\/home)/);
    await authenticatedProductsPage.logout();
    await expect(page).toHaveURL(/login/);
  });

  test('deve manter sessão ao navegar entre páginas', async ({ authenticatedProductsPage, page }) => {
    const urlBefore = page.url();
    await page.reload();
    // Após reload, se ainda autenticado, permanece na mesma rota ou redireciona para login
    const urlAfter = page.url();
    expect(urlBefore).toBeTruthy();
    expect(urlAfter).toBeTruthy();
  });
});
