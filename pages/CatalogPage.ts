import { expect, Locator, Page } from '@playwright/test';

export class CatalogPage {
  private readonly page: Page;
  private readonly cartLink: Locator;
  private readonly cartQuantityBadge: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cartLink = page.getByTestId('nav-cart');
    this.cartQuantityBadge = page.getByTestId('cart-quantity');
  }

  async abrir(): Promise<void> {
    await this.page.goto('/');
  }

  async abrirProducto(nombreProducto: string): Promise<void> {
    const producto = this.page
      .getByTestId('product-name')
      .filter({ hasText: new RegExp(`^\\s*${nombreProducto}\\s*$`) })
      .first();
    await expect(producto).toBeVisible();
    await producto.click();
  }

  async abrirCarrito(): Promise<void> {
    await this.cartLink.click();
  }

  async validarCantidadEnIconoCarrito(cantidadEsperada: string): Promise<void> {
    await expect(this.cartQuantityBadge).toHaveText(cantidadEsperada);
  }
}
