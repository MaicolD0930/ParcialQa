import { test } from '../fixtures/base';

// Caso de prueba: CP-CARRITO-001
// Agregar producto con cantidad específica y validar confirmación e ícono del carrito
test('CP-CARRITO-001: agregar producto con cantidad 2 y verificar confirmación e ícono del carrito', async ({
  catalogPage,
  productPage,
}) => {
  await catalogPage.abrir();
  await catalogPage.abrirProducto('Combination Pliers');

  await productPage.establecerCantidad(2);
  await productPage.agregarAlCarrito();

  await productPage.validarConfirmacionAgregado();
  await productPage.validarCantidadEnIconoCarrito('2');
});

// Caso de prueba: CP-CARRITO-003
// Eliminar un producto del carrito y verificar actualización del total e ícono
test('CP-CARRITO-003: eliminar producto del carrito y verificar que queda vacío', async ({
  catalogPage,
  productPage,
  cartPage,
}) => {
  await catalogPage.abrir();
  await catalogPage.abrirProducto('Combination Pliers');
  await productPage.agregarAlCarrito();
  await productPage.validarConfirmacionAgregado();

  await productPage.irAlCarrito();
  await cartPage.validarProductoEnCarrito('Combination Pliers');

  await cartPage.eliminarProducto('Combination Pliers');
  await cartPage.validarProductoEliminado('Combination Pliers');
  await cartPage.validarCarritoVacio();
});
