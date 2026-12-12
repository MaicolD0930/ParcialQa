import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { CatalogPage } from '../pages/CatalogPage';
import { ProductPage } from '../pages/ProductPage';
import { CartPage } from '../pages/CartPage';

export type Usuario = {
  email: string;
  password: string;
};

type MisFixtures = {
  usuario: Usuario;
  autenticado: void;
  catalogPage: CatalogPage;
  productPage: ProductPage;
  cartPage: CartPage;
};

export const test = base.extend<MisFixtures>({
  usuario: async ({}, use) => {
    await use({
      email: process.env.USER_EMAIL ?? 'testmaicold@gmail.com',
      password: process.env.USER_PASSWORD ?? 'testmaicold@gmail.com',
    });
  },

  autenticado: [
    async ({ page, usuario }, use) => {
      const loginPage = new LoginPage(page);
      await loginPage.abrir();
      await loginPage.iniciarSesion(usuario.email, usuario.password);
      await use();
    },
    { auto: true },
  ],

  catalogPage: async ({ page }, use) => {
    await use(new CatalogPage(page));
  },

  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
});

export { expect };
