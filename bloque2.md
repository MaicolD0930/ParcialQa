# Bloque 2: Exploración y diseño de casos de prueba (HU-07)

**Historia de usuario:** HU-07 — Encontrar productos y gestionar el carrito  
**Aplicación bajo prueba (Bloque 2):** `https://with-bugs.practicesoftwaretesting.com`

---

## Tarea 1: Preguntas al Product Owner

Al analizar los criterios de aceptación de la **HU-07**, se identificaron varias ambigüedades que requieren aclaración antes de definir el comportamiento definitivo:

| Criterio | Ambigüedad detectada | Preguntas para el Product Owner |
| :--- | :--- | :--- |
| **CA-1** | "Ordenar y filtrar por precio" no precisa opciones ni bordes. | 1. ¿Qué criterios de ordenamiento exactos deben existir (precio asc/desc, nombre A–Z/Z–A)?<br>2. ¿El filtro por rango de precio incluye los valores extremos (rango cerrado `[min, max]`)?<br>3. ¿El ordenamiento y el filtro por precio deben funcionar combinados al mismo tiempo? |
| **CA-3** | "El sistema confirma la acción al cliente" no define formato ni contenido. | 4. ¿Qué tipo de confirmación se espera (notificación toast temporal, banner o modal), qué mensaje exacto debe mostrar y durante cuántos segundos debe ser visible? |
| **CA-4** | "El ícono del carrito refleja los productos agregados" es ambiguo sobre qué cuenta. | 5. ¿El contador del ícono debe mostrar la **suma total de unidades** (ej. 2 unidades de un mismo artículo = `2`) o la **cantidad de ítems distintos** (ej. `1`)? |
| **CA-5** | "Muestra cada producto con su precio y el total" no detalla subtotales ni formato. | 6. ¿Cada línea debe mostrar tanto el precio unitario como el subtotal (`precio × cantidad`), además del total general?<br>7. ¿Qué moneda, número de decimales y regla de redondeo deben aplicarse? ¿El total incluye impuestos o envío? |
| **CA-6** | "Eliminar productos del carrito" no define confirmación ni estado vacío. | 8. ¿Se requiere un diálogo de confirmación antes de eliminar un producto o se elimina de inmediato?<br>9. ¿Qué mensaje o vista debe mostrarse cuando se elimina el último producto y el carrito queda vacío? |
| **CA-7** | "No puede superar un límite razonable" es subjetivo y no es verificable tal como está escrito. | 10. ¿Cuál es el **límite máximo exacto** permitido (por ejemplo, 10, 50, 99 unidades o el stock disponible)?<br>11. ¿Ese límite aplica por producto o sobre el total de unidades del carrito?<br>12. ¿Cuál es la cantidad mínima permitida (`1`) y qué mensaje de error debe mostrarse si el usuario ingresa `0`, un número negativo o supera el límite? |
| **General** | La historia inicia con "Como cliente registrado". | 13. ¿Un usuario visitante (sin iniciar sesión) también puede agregar y gestionar el carrito, o debe restringirse únicamente a clientes autenticados? |

---

## Tarea 2: Casos de prueba (7 casos — Positivos y Negativos)

Diseñados siguiendo la estructura vista en clase (**ID `CP-MODULO-00X`**, **Nombre**, **Módulo**, **Técnica de diseño**, **Precondiciones**, **Datos de prueba**, **Pasos**, **Resultado esperado**, **Resultado obtenido** y **Estado** sobre `https://with-bugs.practicesoftwaretesting.com`).

> Los casos **`CP-CARRITO-001`** y **`CP-CARRITO-003`** son los seleccionados para automatización en el **Bloque 3** sobre la versión normal (`https://practicesoftwaretesting.com`).

### CP-CAT-001 — Ordenar productos por precio ascendente y filtrar por rango de precio
| Campo | Detalle |
| :--- | :--- |
| **ID** | `CP-CAT-001` |
| **Nombre** | Ordenar productos por precio ascendente y filtrar por rango de precio |
| **Módulo** | Catálogo de productos |
| **Criterio / Tipo** | CA-1 · Funcional (Positivo) |
| **Técnica de diseño** | Casos de uso / Partición de equivalencia (rango válido) |
| **Precondiciones** | El usuario está registrado y autenticado en Toolshop (`https://with-bugs.practicesoftwaretesting.com`). |
| **Datos de prueba** | Usuario: `testmaicold@gmail.com` / `testmaicold@gmail.com` · Orden: `Price (Low - High)` · Rango: `$35` – `$38` |
| **Pasos** | 1. Ingresar a la página principal de Toolshop.<br>2. En el selector de ordenamiento, seleccionar `Price (Low - High)`.<br>3. Ajustar el slider `Price Range` al rango `$35` – `$38`.<br>4. Observar el listado resultante. |
| **Resultado esperado** | Solo se listan productos con precio entre `$35.00` y `$38.00`, ordenados de menor a mayor precio. |
| **Resultado obtenido** | El ordenamiento sale invertido (mayor a menor: `$125.23`, `$119.24`, `$100.79`) y el slider no filtra el límite superior (ver `BUG-01` y `BUG-02`). |
| **Estado** | **Fallido** (en versión con errores) |

### CP-CARRITO-001 — Agregar producto con cantidad específica y validar confirmación e ícono del carrito
| Campo | Detalle |
| :--- | :--- |
| **ID** | `CP-CARRITO-001` |
| **Nombre** | Agregar producto con cantidad específica y validar confirmación e ícono del carrito |
| **Módulo** | Carrito de compras |
| **Criterio / Tipo** | CA-2, CA-3, CA-4 · Funcional / E2E (Positivo) |
| **Técnica de diseño** | Casos de uso |
| **Precondiciones** | El usuario está autenticado en Toolshop y el carrito está vacío. |
| **Datos de prueba** | Usuario: `testmaicold@gmail.com` / `testmaicold@gmail.com` · Producto: `Combination Pliers` · Cantidad: `2` |
| **Pasos** | 1. Desde la página principal, hacer clic en `Combination Pliers`.<br>2. Incrementar la cantidad a `2` usando el botón `+` (o ingresando `2` en el campo de cantidad).<br>3. Hacer clic en `Add to cart`.<br>4. Observar el mensaje de confirmación y el contador del ícono del carrito. |
| **Resultado esperado** | Se muestra una notificación de confirmación (`Product added to shopping cart.`) y el ícono del carrito refleja `2`. |
| **Resultado obtenido** | Los botones `+`/`-` no funcionan; al ingresar `2` manualmente el badge sí sube, pero en la primera adición no aparece toast y en adiciones siguientes muestra el error falso `"Oeps, something went wrong."` (ver `BUG-03`). |
| **Estado** | **Fallido** (en versión con errores) |

### CP-CARRITO-002 — Validar precio unitario, subtotal y total al actualizar cantidad en el carrito
| Campo | Detalle |
| :--- | :--- |
| **ID** | `CP-CARRITO-002` |
| **Nombre** | Validar precio unitario, subtotal y total al actualizar cantidad en el carrito |
| **Módulo** | Carrito de compras |
| **Criterio / Tipo** | CA-4, CA-5 · Funcional (Positivo) |
| **Técnica de diseño** | Casos de uso / Partición de equivalencia (cantidad válida) |
| **Precondiciones** | El usuario está autenticado con `Combination Pliers` (`$14.15`, cantidad `2`) en el carrito. |
| **Datos de prueba** | Usuario: `testmaicold@gmail.com` / `testmaicold@gmail.com` · Nueva cantidad: `3` |
| **Pasos** | 1. Hacer clic en el ícono del carrito para ir a `/checkout`.<br>2. Verificar el nombre del producto, precio unitario (`$14.15`), subtotal (`$28.30`) y total (`$28.30`).<br>3. Modificar la cantidad a `3` y presionar `Enter`. |
| **Resultado esperado** | El subtotal de la fila se actualiza a `$42.45`, el total general se actualiza a `$42.45` y el ícono del carrito muestra `3`. |
| **Resultado obtenido** | El total general se recalcula, pero la columna de subtotal de cada fila muestra siempre `$00.00` (ver `BUG-04`). |
| **Estado** | **Fallido** (en versión con errores) |

### CP-CARRITO-003 — Eliminar un producto del carrito y verificar actualización del total e ícono
| Campo | Detalle |
| :--- | :--- |
| **ID** | `CP-CARRITO-003` |
| **Nombre** | Eliminar un producto del carrito y verificar actualización del total e ícono |
| **Módulo** | Carrito de compras |
| **Criterio / Tipo** | CA-4, CA-5, CA-6 · Funcional / E2E (Positivo) |
| **Técnica de diseño** | Casos de uso |
| **Precondiciones** | El usuario está autenticado y tiene `Combination Pliers` (cantidad `1`) en el carrito. |
| **Datos de prueba** | Usuario: `testmaicold@gmail.com` / `testmaicold@gmail.com` · Producto a eliminar: `Combination Pliers` |
| **Pasos** | 1. Abrir el carrito (`/checkout`).<br>2. Confirmar que `Combination Pliers` aparece en la tabla.<br>3. Hacer clic en el botón de eliminar (`X`) de esa fila. |
| **Resultado esperado** | El producto desaparece del carrito, se muestra confirmación de eliminación (o estado de carrito vacío), y tanto el total como el ícono del carrito se actualizan. |
| **Resultado obtenido** | El botón `X` no ejecuta ninguna acción; el producto, el total y el contador del carrito permanecen sin cambios (ver `BUG-05`). |
| **Estado** | **Fallido** (en versión con errores) |

### CP-CARRITO-004 — Intentar agregar una cantidad superior al límite razonable permitido
| Campo | Detalle |
| :--- | :--- |
| **ID** | `CP-CARRITO-004` |
| **Nombre** | Intentar agregar una cantidad superior al límite razonable permitido |
| **Módulo** | Carrito de compras |
| **Criterio / Tipo** | CA-2, CA-7 · Funcional (Negativo) |
| **Técnica de diseño** | Valores límite / Partición de equivalencia (partición inválida superior) |
| **Precondiciones** | El usuario está autenticado en el detalle de un producto disponible. |
| **Datos de prueba** | Usuario: `testmaicold@gmail.com` / `testmaicold@gmail.com` · Producto: `Bolt Cutters` · Cantidad: `9999` |
| **Pasos** | 1. Abrir el detalle de `Bolt Cutters`.<br>2. Ingresar `9999` en el campo de cantidad.<br>3. Hacer clic en `Add to cart`. |
| **Resultado esperado** | El sistema rechaza la cantidad por superar el límite permitido, muestra un mensaje de validación claro y **no** agrega unidades excesivas al carrito. |
| **Resultado obtenido** | Muestra el aviso `"You can order at most 99 of this product."`, pero igualmente añade unidades hasta `99` en el carrito con toast de error y en `/checkout` aplica un límite distinto (`max="10"`) (ver `BUG-06`). |
| **Estado** | **Fallido** (en versión con errores) |

### CP-CARRITO-005 — Intentar asignar cantidad cero o negativa a un producto
| Campo | Detalle |
| :--- | :--- |
| **ID** | `CP-CARRITO-005` |
| **Nombre** | Intentar asignar cantidad cero o negativa a un producto |
| **Módulo** | Carrito de compras |
| **Criterio / Tipo** | CA-2, CA-7 · Funcional (Negativo) |
| **Técnica de diseño** | Valores límite / Partición de equivalencia (partición inválida inferior `<= 0`) |
| **Precondiciones** | El usuario está autenticado en el detalle de un producto y/o en `/checkout` con un producto agregado. |
| **Datos de prueba** | Usuario: `testmaicold@gmail.com` / `testmaicold@gmail.com` · Cantidades inválidas: `0` y `-5` |
| **Pasos** | 1. En el detalle de `Bolt Cutters`, ingresar `-5` en el campo de cantidad y hacer clic en `Add to cart`.<br>2. En `/checkout`, cambiar la cantidad de un producto a `0` y luego a `-5`. |
| **Resultado esperado** | El sistema impide ingresar o guardar cantidades `<= 0`, muestra mensaje de validación y no agrega unidades ni mantiene filas con cantidad `0` o negativa. |
| **Resultado obtenido** | En detalle de producto agrega `1` unidad aun enviando `-5`; en `/checkout` permite dejar cantidad `0` como fila activa y conserva `-5` visualmente sin error (ver `BUG-06`). |
| **Estado** | **Fallido** (en versión con errores) |

### CP-CAT-002 — Filtrar por un rango de precio sin productos disponibles
| Campo | Detalle |
| :--- | :--- |
| **ID** | `CP-CAT-002` |
| **Nombre** | Filtrar por un rango de precio sin productos disponibles |
| **Módulo** | Catálogo de productos |
| **Criterio / Tipo** | CA-1 · Funcional (Negativo / Caso borde) |
| **Técnica de diseño** | Valores límite (rango vacío) |
| **Precondiciones** | El usuario está autenticado en la página principal de Toolshop. |
| **Datos de prueba** | Usuario: `testmaicold@gmail.com` / `testmaicold@gmail.com` · Rango de precio: `$1` – `$2` |
| **Pasos** | 1. Abrir la página principal de Toolshop.<br>2. Ajustar el slider `Price Range` al rango `$1` – `$2`. |
| **Resultado esperado** | No se listan productos fuera del rango y el sistema informa que no se encontraron productos coincidentes. |
| **Resultado obtenido** | Al omitirse el límite superior del filtro (`between=price,1`), siguen mostrándose productos de todos los precios por encima de `$2` (ver `BUG-02`). |
| **Estado** | **Fallido** (en versión con errores) |

---

## Tarea 3: Reporte de errores (`https://with-bugs.practicesoftwaretesting.com`)

Durante las pruebas exploratorias sobre la versión con errores se encontraron **6 defectos funcionales** relacionados con los criterios de la **HU-07**:

### BUG-01 — Las opciones de ordenamiento ordenan en sentido inverso
* **Criterio afectado:** CA-1
* **Pasos para reproducir:**
  1. Abrir `https://with-bugs.practicesoftwaretesting.com/#/`.
  2. En el selector de ordenamiento (además mal escrito como `"Sorth"`), seleccionar `Price (Low - High)`.
* **Resultado esperado:** Los productos deben listarse de menor a mayor precio.
* **Resultado obtenido:** Se listan de mayor a menor (`$125.23`, `$119.24`, `$100.79`) porque la petición envía `sort=price,desc`. Ocurre la misma inversión con `Price (High - Low)`, `Name (A - Z)` y `Name (Z - A)`.
* **Evidencia:**  
  ![BUG-01 Ordenamiento invertido](evidencias/bug01_ordenamiento_invertido.png)

---

### BUG-02 — El filtro de rango de precio ("Price Range") no filtra los productos
* **Criterio afectado:** CA-1
* **Pasos para reproducir:**
  1. Abrir `https://with-bugs.practicesoftwaretesting.com/#/`.
  2. Ajustar el slider `Price Range` a un rango acotado (por ejemplo, `35` – `38`).
* **Resultado esperado:** Deben mostrarse únicamente productos con precio entre `$35` y `$38`.
* **Resultado obtenido:** La petición omite el límite superior (`between=price,35`) y la página sigue mostrando productos muy superiores al rango (`$125.23`, `$119.24`, `$100.79`, etc.).
* **Evidencia:**  
  ![BUG-02 Filtro de precio roto](evidencias/bug02_filtro_precio_roto.png)

---

### BUG-03 — Botones `+`/`-` inactivos y notificación de error falsa al agregar al carrito
* **Criterio afectado:** CA-2, CA-3
* **Pasos para reproducir:**
  1. Abrir el detalle de un producto (ej. `/#/product/2`).
  2. Hacer clic en los botones `+` y `-` de cantidad.
  3. Escribir manualmente `2` en el campo de cantidad y hacer clic en `Add to cart`.
* **Resultado esperado:** Los botones `+`/`-` deben cambiar la cantidad y al agregar el producto debe aparecer un mensaje de confirmación exitoso.
* **Resultado obtenido:** Los botones `+`/`-` no modifican la cantidad. Al hacer clic en `Add to cart` en el primer producto no aparece confirmación, y al agregar otro producto aparece un toast rojo de error `"Oeps, something went wrong."` aunque las unidades sí se suman al ícono del carrito. Además, los botones `Add to cart` y `Add to favourites` se solapan visualmente.
* **Evidencia:**  
  ![BUG-03 Toast de error al agregar al carrito](evidencias/bug03_toast_error_agregar_carrito.png)

---

### BUG-04 — Los subtotales por producto muestran siempre `$00.00` en el carrito
* **Criterio afectado:** CA-5
* **Pasos para reproducir:**
  1. Agregar productos al carrito (ej. `Combination Pliers` `$14.15` × 2 y `Pliers` `$12.01` × 2).
  2. Abrir el carrito en `/#/checkout`.
* **Resultado esperado:** Cada fila debe mostrar su subtotal calculado (`$28.30` y `$24.02`) y los encabezados de columna no deben estar duplicados.
* **Resultado obtenido:** Todas las filas muestran `$00.00` en la columna `Total` (incluso después de modificar la cantidad), aunque el total general sí suma `$52.32`. Además, el encabezado `Total` aparece repetido dos veces en la tabla.
* **Evidencia:**  
  ![BUG-04 Subtotales en $00.00](evidencias/bug04_subtotales_cero_carrito.png)

---

### BUG-05 — El botón eliminar (`X`) no elimina productos del carrito
* **Criterio afectado:** CA-6
* **Pasos para reproducir:**
  1. Abrir `/#/checkout` con productos en el carrito (`Combination Pliers` y `Pliers`).
  2. Hacer clic en el botón rojo con `X` de cualquiera de los productos.
* **Resultado esperado:** El producto debe eliminarse del carrito y deben actualizarse el total y el contador del ícono.
* **Resultado obtenido:** El botón no realiza ninguna acción; los productos, el total (`$66.47`) y el contador (`5`) permanecen sin cambios.
* **Evidencia:**  
  ![BUG-05 Eliminar producto no funciona](evidencias/bug05_eliminar_producto_roto.png)

---

### BUG-06 — Validación deficiente e inconsistente de cantidades límite e inválidas (`-5`, `0`, `9999`)
* **Criterio afectado:** CA-7
* **Pasos para reproducir:**
  1. En `/#/product/3` (`Bolt Cutters`), ingresar `9999` en cantidad y hacer clic en `Add to cart`.
  2. En `/#/checkout`, cambiar la cantidad de un producto a `0` y de otro a `-5` (presionando `Tab`).
* **Resultado esperado:** No debe permitirse agregar ni guardar cantidades `<= 0` ni excesivas; los límites deben ser consistentes entre el detalle del producto y el carrito.
* **Resultado obtenido:** Al ingresar `9999` en el producto muestra `"You can order at most 99 of this product."`, pero igualmente añade `99` unidades al carrito con toast de error. En `/checkout` el atributo `max` cambia a `10` (inconsistente con `99`), permite dejar un producto con cantidad `0` y conserva `-5` visualmente sin error mientras el total (`$4,934.08`, además con desfase de `$0.01`) queda desincronizado.
* **Evidencia:**  
  ![BUG-06 Validación de cantidades rota](evidencias/bug06_validacion_cantidades_rota.png)
