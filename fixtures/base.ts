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
  usuario: async ({ request }, use) => {
    const email = process.env.USER_EMAIL || 'testmaicold.qa2@gmail.com';
    const password = process.env.USER_PASSWORD || 'TestMaicold@2026';

    // Garantiza que la cuenta de prueba exista aunque Toolshop reinicie su base de datos.
    // Si ya está registrada, la API responde 422 y el flujo continúa normalmente al login.
    await request.post('https://api.practicesoftwaretesting.com/users/register', {
      data: {
        first_name: 'Maicold',
        last_name: 'Test',
        dob: '1998-05-15',
        phone: '3001234567',
        email,
        password,
        address: {
          street: 'Calle 10 # 20-30',
          city: 'Medellin',
          state: 'Antioquia',
          country: 'CO',
          postal_code: '050001',
        },
      },
    });

    await use({ email, password });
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
