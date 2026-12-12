import { expect, Locator, Page } from '@playwright/test';

export class ProductPage {
  private readonly page: Page;
  private readonly quantityInput: Locator;
  private readonly increaseQuantityButton: Locator;
  private readonly addToCartButton: Locator;
  private readonly confirmationAlert: Locator;
  private readonly cartQuantityBadge: Locator;
  private readonly cartLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.quantityInput = page.getByTestId('quantity');
    this.increaseQuantityButton = page.getByTestId('increase-quantity');
    this.addToCartButton = page.getByTestId('add-to-cart');
    this.confirmationAlert = page.getByRole('alert', { name: 'Product added to shopping cart.' });
    this.cartQuantityBadge = page.getByTestId('cart-quantity');
    this.cartLink = page.getByTestId('nav-cart');
  }

  async establecerCantidad(cantidad: number): Promise<void> {
    await expect(this.quantityInput).toBeVisible();
    if (cantidad > 1) {
      for (let i = 1; i < cantidad; i++) {
        await this.increaseQuantityButton.click();
      }
    } else {
      await this.quantityInput.fill(String(cantidad));
    }
    await expect(this.quantityInput).toHaveValue(String(cantidad));
  }

  async agregarAlCarrito(): Promise<void> {
    await this.addToCartButton.click();
  }

  async validarConfirmacionAgregado(): Promise<void> {
    await expect(this.confirmationAlert).toBeVisible();
    await expect(this.confirmationAlert).toContainText('Product added to shopping cart.');
  }

  async validarCantidadEnIconoCarrito(cantidadEsperada: string): Promise<void> {
    await expect(this.cartQuantityBadge).toHaveText(cantidadEsperada);
  }

  async irAlCarrito(): Promise<void> {
    await this.cartLink.click();
  }
}
