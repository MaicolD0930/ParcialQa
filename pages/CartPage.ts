import { expect, Locator, Page } from '@playwright/test';

export class CartPage {
  private readonly page: Page;
  private readonly cartTotal: Locator;
  private readonly cartQuantityBadge: Locator;
  private readonly emptyCartMessage: Locator;
  private readonly alertMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cartTotal = page.getByTestId('cart-total');
    this.cartQuantityBadge = page.getByTestId('cart-quantity');
    this.emptyCartMessage = page.getByText('The cart is empty. Nothing to display.');
    this.alertMessage = page.getByRole('alert', { name: 'Product deleted.' });
  }

  private filaDeProducto(nombreProducto: string): Locator {
    return this.page.getByRole('row', { name: nombreProducto }).first();
  }

  async validarProductoEnCarrito(nombreProducto: string): Promise<void> {
    await expect(this.page).toHaveURL(/\/checkout/);
    await expect(this.filaDeProducto(nombreProducto)).toBeVisible();
    await expect(this.cartTotal).toBeVisible();
  }

  async eliminarProducto(nombreProducto: string): Promise<void> {
    // Toolshop renderiza el botón de eliminar como <a class="btn btn-danger"> sin href, role ni data-test.
    const botonEliminar = this.filaDeProducto(nombreProducto).locator('a.btn-danger');
    await expect(botonEliminar).toBeVisible();
    await botonEliminar.click();
  }

  async validarProductoEliminado(nombreProducto: string): Promise<void> {
    await expect(this.filaDeProducto(nombreProducto)).toHaveCount(0);
    await expect(this.alertMessage).toContainText('Product deleted.');
  }

  async validarCarritoVacio(): Promise<void> {
    await expect(this.emptyCartMessage).toBeVisible();
    await expect(this.cartQuantityBadge).toHaveCount(0);
  }
}
