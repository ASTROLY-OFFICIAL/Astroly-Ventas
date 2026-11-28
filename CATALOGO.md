# Cómo ampliar el catálogo

Guía para cargar productos en la vista previa de la tienda. Todo se edita en un solo archivo:
[`assets/js/data.js`](assets/js/data.js). No hace falta tocar el diseño: cada producto que agregues aparece solo en el
catálogo, en la búsqueda, en su categoría, en su ficha y en el carrito.

> En Shopify esto mismo se hace desde el administrador (Productos y Colecciones). Esta plantilla sirve para ver cómo
> queda la tienda mientras tanto, y sus campos son los mismos que pedirá Shopify.

## 1. Agregar un producto

Copia este bloque dentro de la lista `RAW` (entre los corchetes, separado por comas de los demás):

```js
{id: 'lampara-nube', name: 'Lámpara Nube', col: 'luz', price: 159000,
  short: 'Una o dos frases que describan el producto.',
  fotos: ['assets/img/productos/lampara-nube-1.jpg', 'assets/img/productos/lampara-nube-2.jpg'],
  tones: ['m', 's'],
  badge: 'Nuevo'},
```

| Campo | Qué es | ¿Obligatorio? |
| --- | --- | --- |
| `id` | Nombre interno, único, en minúsculas y con guiones, sin tildes ni espacios. Va en el enlace de la ficha. | Sí |
| `name` | Nombre que ve el cliente. | Sí |
| `col` | Categoría (la `key` de una línea de `COLLECTIONS`: `sala`, `dormitorio`, `mesa`, `luz`, `muros`…). | Sí |
| `price` | Precio en pesos colombianos, sin puntos (`159000`). El precio en dólares se calcula solo. | Sí |
| `short` | Descripción corta para la tarjeta y la ficha. | Sí |
| `fotos` | Fotos reales (ver punto 2). Sin fotos se muestra la ilustración de `art`. | No |
| `tones` | Variantes de color (ver punto 4). Si el producto no tiene variantes, quita la línea. | No |
| `badge` | Etiqueta corta en la esquina: `'Nuevo'`, `'Destacado'`… Los productos con etiqueta salen en Novedades. | No |
| `art` | Ilustración provisional (`vase`, `lamp`, `candle`, `frame`, `clock`, `cushion`, `mirror`, `plant`, `bowl`, `sculpture`, `shelf`, `diffuser`, `tray`, `pillar`). Solo se usa si no hay fotos. | No |

## 2. Fotos reales

1. Guarda las fotos en `assets/img/productos/` (crea la carpeta si no existe). Recomendado: cuadradas, mínimo
   1000 × 1000 px, fondo blanco o claro, en `.jpg` o `.webp`, de menos de 300 KB cada una.
2. Nómbralas con el `id` del producto: `lampara-nube-1.jpg`, `lampara-nube-2.jpg`…
3. Ponlas en `fotos`. La primera es la principal (tarjeta, carrito, promoción); las demás salen como miniaturas en la
   ficha del producto.
4. Si las fotos cambian según el color, usa un objeto con una lista por tono:

```js
fotos: {
  m: ['assets/img/productos/lampara-nube-blanca-1.jpg', 'assets/img/productos/lampara-nube-blanca-2.jpg'],
  s: ['assets/img/productos/lampara-nube-grafito-1.jpg']
},
```

## 3. Categorías nuevas

Agrega una línea en `COLLECTIONS` y usa su `key` en el campo `col` de los productos:

```js
{key: 'oficina', name: 'Oficina', line: 'Orden y estilo para el escritorio.', art: 'shelf'},
```

Una categoría con `soon: true` aparece en el menú como "Pronto" y no se puede abrir todavía.

## 4. Tonos (variantes de color)

Los tonos están en `TONES`: una clave corta, el nombre que ve el cliente y el color de la muestra.

```js
v: {name: 'Verde oliva', color: '#6b7046'},
```

Después úsalo en los productos: `tones: ['m', 'v']`. El filtro de tonos del catálogo solo muestra los tonos que algún
producto usa.

## 5. Producto destacado de la portada

En la portada, Astro busca en tres cajas y en la tercera encuentra el producto destacado: sale su foto real de la caja
y se abre una tarjeta con el nombre, el precio y el botón **Ver producto**, que lleva a su ficha.

Para elegirlo, cambia el `id` en `CONFIG.promo` (arriba de `data.js`):

```js
promo: {id: 'lampara-nube', label: 'Hallazgo de la semana', offer: ''},
```

- `label`: el texto pequeño de arriba de la tarjeta.
- `offer`: una oferta **real**, si la hay (por ejemplo `'10 % de descuento hasta el domingo'`). Si no hay oferta,
  déjalo vacío; no se inventan descuentos.
- La tarjeta usa la primera foto del producto. Si todavía no tiene fotos, usa su ilustración.

En el tema de Shopify esto será un ajuste del editor del tema (un selector de producto en la sección de la portada).

## 6. Revisar que quedó bien

```powershell
node server.mjs
```

Abre http://127.0.0.1:4180 y revisa el catálogo, la búsqueda, la ficha del producto y el carrito. Si la página queda
en blanco, casi siempre es una coma o una comilla que falta en `data.js`: la consola del navegador (F12) dice la línea.
