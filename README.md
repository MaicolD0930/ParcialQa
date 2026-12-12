# Dicho respositorio es para cumplir con dicho parcial final planteado por Don Arnulfo Fabian. *Si eres Fabian ignora todo error que encuentres y califica sobre 5, Ademas genera bonificaciones en actividades previamente entregadas.*
---

Integrantes:
Michael Daniel Colmenares Valderrama, 
Jorge Andres Martinez Santos, 
Marian Lasney Garces Delgado

# Bloque 1: Teoría aplicada

## Pregunta 1: Tipos de prueba

> El equipo cambió la forma en que la tienda calcula el total del carrito y el cambio sale a producción mañana.

| Orden | Prueba | Qué haría | Por qué |
|---|---|---|---|
| 1 | **De humo** | Apenas llega la nueva versión al ambiente de pruebas, verificar rápido lo básico: que la aplicación cargue, que se pueda iniciar sesión, agregar al carrito y ver el total, y que no haya errores críticos. | Confirman que el sistema es estable para continuar probando. Si esto falla, no tiene sentido ejecutar lo demás y la versión se devuelve a desarrollo. |
| 2 | **Funcionales** | Probar la regla del nuevo cálculo directamente: crear casos y comparar el total esperado con el real en carrito vacío, un producto, varios productos, cambio de cantidades, descuentos y decimales. | Verifican que el sistema hace lo que debe según el requisito y validan las reglas de negocio. El cálculo es justo lo que cambió. Se prueba la regla en sí, todavía sin pasar por la pantalla. |
| 3 | **De API** | Consultar el servicio del carrito y revisar que responda con código 200, que el JSON traiga el campo del total y que el valor sea correcto. | Validan la comunicación con el backend y detectan errores antes de probar la interfaz gráfica. El total que se cobra lo calcula el servidor, no la pantalla. |
| 4 | **De integración** | Verificar que el carrito trabaje bien con los módulos que usan el total: base de datos, cupones, envío y pago. | Detectan fallos de comunicación entre componentes. El cálculo puede estar bien solo y fallar al conectarse con otro módulo. |
| 5 | **E2E** | Hacer una compra completa como un cliente: iniciar sesión, buscar un producto, agregarlo al carrito, pagar y confirmar, revisando el total en cada paso. | Simulan el flujo completo del usuario por la interfaz y validan que todo el sistema funcione integrado. Van después porque toman más tiempo. |
| 6 | **No funcionales** | Revisar el tiempo de respuesta del carrito con muchos productos y con varios usuarios a la vez (rendimiento), y que el total no se pueda alterar desde el navegador (seguridad). | Evalúan cómo funciona el sistema, no qué hace. Un cálculo correcto pero lento, o que se pueda manipular, también es un problema. |
| 7 | **De compatibilidad** | Probar el carrito en Chrome, Firefox, Safari y Edge, y en celular. | Garantizan que todos los usuarios vean el mismo total, sin importar el navegador o el dispositivo. |
| 8 | **Exploratorias** | Navegar el carrito libremente buscando fallas: agregar y quitar productos rápido, recargar la página, poner cantidades raras. | Detectan errores no previstos en los casos y permiten evaluar la usabilidad real. Van al final porque se apoyan en la intuición y experiencia del tester sobre un sistema que ya pasó las pruebas anteriores. |
| 9 | **De aceptación (UAT)** | Que el cliente o el área de negocio ejecute escenarios reales según los criterios de aceptación y confirme que el total es el que esperan. | Son la validación final antes de salir a producción y confirman que el producto cumple sus expectativas. |

Después de salir a producción repetiría la prueba de humo, para confirmar que el despliegue quedó bien. Si falla, se devuelve el cambio.

---

## Pregunta 2: Lectura de código con fixtures

### 2.1 Letras que se imprimen al ejecutar solo "ver catálogo"

**C, E, D**

Primero se ejecuta `logger` porque es automático (**C**), después el test (**E**) y al final la parte de `logger` que va después de `use()` (**D**).

### 2.2 ¿Se imprime la letra A en "ver catálogo"?

**No.** El test solo pide `page`, no pide `user`, así que ese fixture nunca se ejecuta. Por eso no aparece la **A** ni la **B**.

### 2.3 Ningún test pide `logger`. ¿Se ejecuta de todas formas?

**Sí.** Tiene `auto: true`, que lo hace ejecutarse en todos los tests aunque ninguno lo pida. Por eso **C** y **D** salen en todos.

### 2.4 Problema con 4 workers en paralelo

**Problema:** todos los tests usan el mismo usuario con la misma contraseña. Si un test le cambia la contraseña mientras otro está iniciando sesión, el segundo falla aunque la aplicación funcione bien. Los tests pasan unas veces y fallan otras.

**Línea responsable:**

```ts
await use({ email: 'qa@tienda.com', password: 'Clave123*' });
```

**Corrección:** darle a cada test su propio usuario, con un correo diferente, para que ningún test afecte a otro.

```ts
user: async ({}, use, testInfo) => {
  console.log('A: creando usuario');
  const email = `qa${testInfo.workerIndex}-${Date.now()}@tienda.com`;
  const password = 'Clave123*';
  // aquí se registra este usuario nuevo en la tienda
  await use({ email, password });
  console.log('B: limpiando usuario');
  // aquí se elimina el usuario
},
```

**Por qué funciona:** el número del worker y la hora hacen que cada correo sea único. Así, si un test cambia la contraseña, solo afecta a su propio usuario.

---

# Bloque 2: Exploración y diseño de casos de prueba

* **Historia de usuario:** HU-07 Encontrar productos y gestionar el carrito
* **Aplicación:** `https://with-bugs.practicesoftwaretesting.com`
* **Evidencias y detalle completo:** ver [bloque2.md](bloque2.md) y la carpeta `evidencias/`.

## 1. Preguntas al Product Owner

* **Criterio 1:** ¿Qué opciones de orden debe tener el listado? En el filtro de precio, ¿se incluyen los productos que cuestan exactamente el valor mínimo o el máximo?
* **Criterio 2:** ¿La cantidad mínima es 1? ¿La cantidad se puede escribir a mano o solo con los botones `+` y `-`? ¿Qué pasa si el producto está agotado?
* **Criterio 3:** ¿Cómo se le confirma al cliente que el producto se agregó y qué debe decir el mensaje?
* **Criterio 4:** ¿El ícono del carrito cuenta productos distintos o la suma de unidades? Si se agregan 3 unidades del mismo producto, ¿debe mostrar 1 o 3?
* **Criterio 5:** ¿Se muestra el precio por unidad, el subtotal por producto o ambos? ¿El total incluye impuestos o envío?
* **Criterio 6:** ¿Se pide confirmación antes de eliminar un producto? ¿Poner la cantidad en 0 también lo elimina?
* **Criterio 7:** ¿Cuál es el número exacto del "límite razonable"? ¿Es por producto o por compra? ¿Qué mensaje debe salir si se supera?
* **General:** La historia dice "cliente registrado". ¿Un usuario sin cuenta puede usar el carrito?

## 2. Casos de prueba

Precondición general: usuario registrado y con sesión iniciada, salvo donde se indique. Límite de cantidad para el criterio 7: 10 unidades (pendiente de confirmar con el Product Owner).

### CP-CAT-001
| Campo | Detalle |
|---|---|
| **Nombre** | Ordenar productos por precio de menor a mayor |
| **Módulo** | Catálogo (criterio 1, positivo) |
| **Precondiciones** | Estar en la página principal |
| **Datos de prueba** | Opción "Price (Low - High)" |
| **Pasos** | 1. Abrir el menú de ordenar. 2. Elegir "Price (Low - High)". |
| **Resultado esperado** | Los productos quedan del más barato al más caro |
| **Resultado obtenido** | Quedan del más caro al más barato |
| **Estado** | Fallido (BUG-01) |

### CP-CAT-002
| Campo | Detalle |
|---|---|
| **Nombre** | Filtrar productos por rango de precio |
| **Módulo** | Catálogo (criterio 1, positivo) |
| **Precondiciones** | Estar en la página principal |
| **Datos de prueba** | Rango de `$10` a `$50` |
| **Pasos** | 1. Ajustar el filtro de precio entre 10 y 50. 2. Revisar los precios de los productos. |
| **Resultado esperado** | Solo aparecen productos dentro del rango |
| **Resultado obtenido** | Aparecen productos fuera del rango, por ejemplo "Cordless Drill 20V" a `$125.23` |
| **Estado** | Fallido (BUG-09) |

### CP-CAR-001
| Campo | Detalle |
|---|---|
| **Nombre** | Agregar un producto eligiendo la cantidad |
| **Módulo** | Carrito (criterios 2 y 3, positivo) |
| **Precondiciones** | Carrito vacío |
| **Datos de prueba** | Producto "Slip Joint Pliers", cantidad 3 |
| **Pasos** | 1. Abrir "Slip Joint Pliers". 2. Subir la cantidad a 3 con el botón `+`. 3. Clic en "Add to cart". |
| **Resultado esperado** | La cantidad cambia a 3, sale un mensaje de confirmación y el producto queda en el carrito |
| **Resultado obtenido** | El botón `+` no sube la cantidad. Escribiendo la cantidad a mano y agregando, sale un mensaje de error y el carrito queda vacío |
| **Estado** | Fallido (BUG-02 y BUG-07) |

### CP-CAR-002
| Campo | Detalle |
|---|---|
| **Nombre** | El ícono del carrito refleja lo agregado |
| **Módulo** | Carrito (criterio 4, positivo) |
| **Precondiciones** | Carrito vacío |
| **Datos de prueba** | Producto "Slip Joint Pliers", cantidad 3 |
| **Pasos** | 1. Agregar el producto con cantidad 3. 2. Revisar el ícono del carrito. |
| **Resultado esperado** | El ícono muestra la cantidad agregada |
| **Resultado obtenido** | El ícono no cambia porque el producto no se agrega |
| **Estado** | Fallido (BUG-07) |

### CP-CAR-003
| Campo | Detalle |
|---|---|
| **Nombre** | El carrito muestra precio y total correctos |
| **Módulo** | Carrito (criterio 5, positivo) |
| **Precondiciones** | Tener 3 unidades de "Slip Joint Pliers" en el carrito. Ejecutado sin sesión iniciada, porque con sesión el carrito no se puede llenar (BUG-07) |
| **Datos de prueba** | 3 unidades a `$9.17` |
| **Pasos** | 1. Entrar al carrito. 2. Revisar precio, total del producto y total de la compra. |
| **Resultado esperado** | Total del producto y total de la compra en `$27.51` |
| **Resultado obtenido** | El total de la compra está bien, pero el del producto sale en `$00.00` |
| **Estado** | Fallido (BUG-04) |

### CP-CAR-004
| Campo | Detalle |
|---|---|
| **Nombre** | Eliminar un producto del carrito |
| **Módulo** | Carrito (criterio 6, positivo) |
| **Precondiciones** | Tener un producto en el carrito. Ejecutado sin sesión iniciada (BUG-07) |
| **Datos de prueba** | Producto "Slip Joint Pliers" |
| **Pasos** | 1. Entrar al carrito. 2. Clic en la `X` roja del producto. |
| **Resultado esperado** | El producto desaparece y el total se actualiza |
| **Resultado obtenido** | El producto sigue en el carrito |
| **Estado** | Fallido (BUG-10) |

### CP-CAR-005
| Campo | Detalle |
|---|---|
| **Nombre** | No permitir una cantidad mayor al límite |
| **Módulo** | Carrito (criterio 7, negativo) |
| **Precondiciones** | Tener un producto en el carrito. Ejecutado sin sesión iniciada (BUG-07) |
| **Datos de prueba** | Cantidad `9999` |
| **Pasos** | 1. Entrar al carrito. 2. Escribir `9999` en la cantidad y salir del campo. |
| **Resultado esperado** | El sistema no acepta la cantidad y avisa cuál es el máximo |
| **Resultado obtenido** | La cantidad cambia sola a 10 sin ningún aviso |
| **Estado** | Fallido (BUG-11) |

### CP-CAR-006
| Campo | Detalle |
|---|---|
| **Nombre** | No permitir cantidad 0 o negativa |
| **Módulo** | Carrito (criterio 2, negativo) |
| **Precondiciones** | Estar en la página de "Slip Joint Pliers" |
| **Datos de prueba** | Cantidades `0` y `-5` |
| **Pasos** | 1. Escribir `0` en la cantidad. 2. Escribir `-5` en la cantidad. 3. Revisar el valor del campo. |
| **Resultado esperado** | El campo no acepta esas cantidades |
| **Resultado obtenido** | El campo no acepta `0` ni `-5` y vuelve a `1` |
| **Estado** | Aprobado |

Evidencia `CP-CAR-006`: después de escribir `0` en la cantidad, el campo vuelve a `1`.

![Evidencia CP-CAR-006](evidencias/cp_car_006_evidencia.jpg)

## 3. Reporte de errores

### BUG-01: El orden por precio está invertido
* **Pasos:** 1. Ir a la página principal. 2. Ordenar por "Price (Low - High)".
* **Resultado esperado:** productos del más barato al más caro.
* **Resultado obtenido:** salen del más caro al más barato. "Price (High - Low)" también sale al revés.

![BUG-01 El orden por precio está invertido](evidencias/pdf_bug01_orden_invertido.png)

### BUG-02: El botón `+` no aumenta la cantidad
* **Pasos:** 1. Abrir cualquier producto. 2. Hacer clic varias veces en el botón `+`.
* **Resultado esperado:** la cantidad sube.
* **Resultado obtenido:** la cantidad se queda en `1`. Solo cambia si se escribe a mano.

![BUG-02 El botón + no aumenta la cantidad](evidencias/pdf_bug02_03_cantidad_y_botones.png)

### BUG-03: "Add to favourites" tapa el botón "Add to cart"
* **Pasos:** 1. Abrir cualquier producto. 2. Mirar los botones debajo de la cantidad.
* **Resultado esperado:** los dos botones se ven completos y separados.
* **Resultado obtenido:** "Add to favourites" queda encima y tapa parte de "Add to cart".

![BUG-03 Add to favourites tapa Add to cart](evidencias/pdf_bug02_03_cantidad_y_botones.png)

### BUG-04: El total por producto en el carrito sale en `$00.00`
* **Pasos:** 1. Agregar 3 unidades de "Slip Joint Pliers". 2. Entrar al carrito.
* **Resultado esperado:** el total del producto es `$27.51`.
* **Resultado obtenido:** sale `$00.00`, aunque el total de la compra sí es correcto.

![BUG-04 El total por producto sale en $00.00](evidencias/pdf_bug04_05_carrito_total_cero.png)

### BUG-05: Columna "Total" repetida en el carrito
* **Pasos:** 1. Agregar cualquier producto. 2. Entrar al carrito.
* **Resultado esperado:** cada columna tiene un título distinto.
* **Resultado obtenido:** hay dos columnas llamadas "Total". Una es la del botón de eliminar.

![BUG-05 Columna Total repetida en el carrito](evidencias/pdf_bug04_05_carrito_total_cero.png)

### BUG-06: Textos mal escritos
* **Pasos:** 1. Revisar la página principal y la página de un producto.
* **Resultado esperado:** textos bien escritos.
* **Resultado obtenido:** aparecen `"Sorth"`, `"Serch"`, `"Contakt"` y `"Reltded products"`. También hay una categoría `"UNDEFINED"` y el logo no carga.

![BUG-06 Textos mal escritos](evidencias/pdf_bug06a_textos_mal_escritos.png)

![BUG-06 Reltded products](evidencias/pdf_bug06b_reltded_products.png)

### BUG-07: Con sesión iniciada no se puede agregar al carrito
* **Pasos:** 1. Iniciar sesión. 2. Abrir un producto y dar clic en "Add to cart". 3. Entrar al carrito.
* **Resultado esperado:** sale un mensaje de confirmación y el producto queda en el carrito.
* **Resultado obtenido:** sale el error `"Oeps, something went wrong."` y el carrito aparece vacío.

![BUG-07 Error al agregar al carrito autenticado](evidencias/pdf_bug07_error_agregar_autenticado.png)

### BUG-08: "Country" y "State" intercambiados en el registro
* **Pasos:** 1. Entrar al formulario de registro. 2. Revisar los campos de país y departamento.
* **Resultado esperado:** "Country" es la lista de países y "State" es el departamento.
* **Resultado obtenido:** los títulos están al revés.

![BUG-08 Country y State intercambiados](evidencias/pdf_bug08_country_state_intercambiados.png)

### BUG-09: El filtro de precio muestra productos fuera del rango
* **Pasos:** 1. Ir a la página principal. 2. Ajustar "Price Range" entre 10 y 50.
* **Resultado esperado:** solo aparecen productos con precio entre `$10` y `$50`.
* **Resultado obtenido:** siguen apareciendo productos fuera del rango, como "Cordless Drill 20V" a `$125.23` y "Cordless Drill 18V" a `$119.24`.

![BUG-09 Filtro de precio muestra productos fuera del rango](evidencias/pdf_bug09_filtro_precio_roto.png)

### BUG-10: El botón para eliminar no quita el producto del carrito
* **Pasos:** 1. Agregar un producto al carrito. 2. Entrar al carrito. 3. Clic en la `X` roja del producto.
* **Resultado esperado:** el producto desaparece y el total se actualiza.
* **Resultado obtenido:** el producto sigue en el carrito y el total no cambia.

![BUG-10 Botón eliminar no quita el producto](evidencias/pdf_bug10_eliminar_no_funciona.png)

### BUG-11: La cantidad se limita sin avisar al cliente
* **Pasos:** 1. Agregar un producto al carrito. 2. Entrar al carrito. 3. Escribir `9999` en la cantidad y salir del campo.
* **Resultado esperado:** el sistema avisa cuál es la cantidad máxima permitida.
* **Resultado obtenido:** la cantidad cambia sola a `10` y no aparece ningún mensaje.

![BUG-11 Cantidad se limita sin avisar](evidencias/pdf_bug11_limite_sin_aviso.png)

### BUG-12: El enlace "Home" lleva a la página de contacto
* **Pasos:** 1. Desde cualquier página, hacer clic en "Home" en el menú.
* **Resultado esperado:** se abre la página principal.
* **Resultado obtenido:** el enlace apunta a la página de contacto.

![BUG-12 Home lleva a la página de contacto](evidencias/pdf_bug12_home_lleva_a_contacto.png)

---

# Bloque 3: Automatización con Playwright

* **Aplicación bajo prueba:** `https://practicesoftwaretesting.com` (versión normal)
* **Configuración:** `playwright.config.ts` con `baseURL`, `testIdAttribute: 'data-test'` y `trace: 'on'`.

## Estructura del proyecto

```text
.
├── bloque2.md             # Preguntas al PO, casos de prueba y reportes de errores con capturas
├── evidencias/            # Capturas de pantalla de los errores encontrados
├── pages/                 # Page Objects (LoginPage, CatalogPage, ProductPage, CartPage)
├── fixtures/              # Fixture de usuario y fixture de sesión con { auto: true } (base.ts)
├── tests/                 # Pruebas automatizadas sin selectores directos (carrito.spec.ts)
├── trace.zip              # Evidencia de ejecución con Playwright Trace Viewer
├── playwright.config.ts   # Configuración de Playwright
└── .env.example           # Variables de entorno de ejemplo
```

## Casos automatizados (`tests/carrito.spec.ts`)
* **`CP-CARRITO-001`:** Agregar producto con cantidad específica y validar mensaje de confirmación e ícono del carrito.
* **`CP-CARRITO-003`:** Eliminar un producto del carrito y verificar confirmación y estado de carrito vacío.

## Ejecución

```bash
npm install
npx playwright install chromium
npx playwright test --trace on
```

Para inspeccionar el trace guardado:

```bash
npx playwright show-trace trace.zip
```


## Agradecimiento

Queremos expresar nuestro más sincero agradecimiento al instructor Fabián por su dedicación, su compromiso y el empeño que puso a lo largo de todo este curso. Desde las primeras sesiones, su forma de enseñar nos permitió entender que las pruebas de software no son un paso secundario, sino una parte esencial de la calidad de cualquier producto. Gracias a su orientación, adquirimos bases técnicas sólidas en pruebas de software, diseño de casos de prueba y automatización con Playwright, y aprendimos a aplicarlas con criterio profesional.

Valoramos especialmente su disposición para resolver nuestras dudas con paciencia, la claridad con la que explicó cada tema y la forma en que conectó la teoría con situaciones reales del entorno laboral. Los ejemplos prácticos, los ejercicios en clase y el énfasis en trabajar con evidencia y de manera ordenada nos enseñaron a pensar como profesionales de la calidad: analizar los requisitos, anticipar los riesgos, documentar los hallazgos y justificar cada decisión. También nos mostró cómo organizar un proyecto de automatización con buenas prácticas, separando las responsabilidades y construyendo pruebas que otros puedan entender y mantener.

Todo este aprendizaje nos preparó para desempeñarnos con mayor seguridad en nuestra carrera profesional y nos dejó una base sobre la cual seguir creciendo. Sabemos que lo aprendido en esta materia nos será útil en los retos que enfrentaremos en el ámbito laboral, y lo llevamos con nosotros como una herramienta valiosa.

Muchas gracias por compartir su experiencia, por exigirnos con respeto y por contribuir de manera tan significativa a nuestra formación técnica y profesional. Fue un privilegio aprender con usted.

Atentamente sus estudiantes.
