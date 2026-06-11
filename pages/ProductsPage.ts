import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductsPage extends BasePage {
  readonly productCards: Locator;
  readonly pageHeader: Locator;
  readonly logoutButton: Locator;
  readonly noResultsMessage: Locator;

  constructor(page: Page) {
    super(page);
    // Seletores baseados na estrutura do ServeRest front (React + Bootstrap)
    this.productCards = page.locator('[data-testid="product-detail-link"], .card');
    this.pageHeader = page.locator('h1, .navbar-brand');
    this.logoutButton = page.locator('[data-testid="logout"], a[href="/login"]');
    this.noResultsMessage = page.locator('text=Nenhum produto foi encontrado');
  }

  async gotoHome(): Promise<void> {
    await this.page.goto('/home');
  }

  async gotoAdminHome(): Promise<void> {
    await this.page.goto('/admin/home');
  }

  async getProductCount(): Promise<number> {
    await this.productCards.first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => null);
    return this.productCards.count();
  }

  async getProductNameAt(index: number): Promise<string> {
    const card = this.productCards.nth(index);
    return (await card.locator('[data-testid="product-detail-link"], .card-title').textContent()) ?? '';
  }

  async logout(): Promise<void> {
    await this.logoutButton.click();
    await this.page.waitForURL(/\/login/);
  }

  async isLoaded(): Promise<boolean> {
    await this.pageHeader.waitFor({ state: 'visible', timeout: 10000 });
    return this.pageHeader.isVisible();
  }
}
