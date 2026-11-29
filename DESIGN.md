# Sistema visual de la tienda astroly

Lo que renderiza hoy `assets/css/tienda.css` (sistema de la v2). Si cambias una decisión, actualiza este archivo y
`CONTEXTO.md`.

## Color

Blanco y negro del kit de Astroly sobre un blanco hueso, con un único acento lima (solo en el tema claro).

| Token | Claro | Noche | Uso |
| --- | --- | --- | --- |
| `--c-bg` | `#F3F1EC` blanco hueso | `#050505` negro | Lienzo de la página |
| `--c-ink` | `#0a0a0a` | `#f2f2f2` | Texto, botones principales, contador |
| `--c-muted` / `--c-soft` | `#57534c` / `#e5e1d9` | `#8c8c8c` / `#161616` | Texto secundario y rellenos |
| `--acc` | `#D9FF3F` lima | `#D9FF3F` (solo interacciones) | Etiquetas Nuevo/Destacado, contador del carrito, filtro activo, selección y brillo de la portada (solo claro). En ambos temas: botones al pasar el cursor, favoritos marcados, botones "Agregado", subrayado de enlaces, mega menú abierto, avisos, halo de los campos y confirmación de cuenta. Siempre con texto negro encima |
| `--b-bg` / `--b-ink` | `#000` / `#f2f2f2` | `#ececec` / `#0a0a0a` | Bandas invertidas (`.band`), como el pie |

- Tarjetas y paneles blancos con borde fino y sombra suave sobre el lienzo (`--glass`, `--glass-edge`, `--glass-shadow`).
- Antes el lienzo era gris `#979797`; quienes probaron la web lo sintieron apagado, por eso pasó a blanco hueso.
- Tema "noche" con `data-theme="dark"` (se guarda en `localStorage astroly-theme`).
- Los tonos de producto (Blanco, Grafito, Perla, Hueso) y las ilustraciones de `art.js` representan el producto, no
  la interfaz.

## Forma y densidad

- Esquinas poco curvas: tarjetas 8 px (`--card-r`), botones, chips y campos 6–8 px (`--pill`, `--radius`), portada 12 px.
- Densidad de tienda grande: cuadrícula de 6 columnas (5 y 4 en pantallas medianas, 2 en celular) con 8–10 px de
  separación; tarjeta con imagen cuadrada, categoría pequeña, nombre en dos líneas, precio en Geist Mono 15 px y
  botón Agregar de 32 px. Novedades en fila de 7.
- Catálogo con esquinas totalmente rectas (tarjetas, botones, chips, búsqueda y orden dentro de `.catalog`); el resto de
  la tienda mantiene las esquinas de 6–8 px. En PC sus tarjetas miden ~250 px de ancho (`minmax(244px,1fr)`).
- La barra del catálogo (título, búsqueda, orden y filtros) queda fija arriba al bajar. En celular los tres grupos de
  filtros van en una sola fila deslizable para que la barra fija ocupe poco. Al acercarse al final de la
  cuadrícula se cargan más productos solos.

## Tipografía y movimiento

- Urbanist (texto) y Geist Mono (precios, etiquetas técnicas, globos de la mascota), en `assets/fonts/`.
- Textos cortos y títulos pequeños: la atención va a los productos.
- Curva `cubic-bezier(.23,1,.32,1)`. Respetar `prefers-reduced-motion`.

## Portada

Tarjeta de vidrio compacta: a la izquierda "Encuentra lo que buscas", texto corto y botones; a la derecha la escena en
8 bits (`escena.js`, lienzo de 200×80 sin suavizado): cajas de cartón en grises con contorno negro, Astro busca en
ellas y en la tercera aparece una lámpara con rayos cálidos. De la tercera caja sale el producto destacado con su foto real en un recuadro blanco de borde negro. Entonces se
despliega la promoción: tarjeta blanca con imagen del producto, botón "Ver producto" y
borde negro de 2 px, sombra dura de 4 px y apertura en pasos (estilo 8 bits). En celular la promoción se despliega
encima de la escena (sobre las dos primeras cajas), sin reservar espacio. Tocar la escena la repite.

## Mascota: Astro

Estrellita de 8 bits (`mascota.js`): estrella gordita de cinco puntas, negra con brillo gris en el borde de arriba,
ojos blancos con pupila de 1×2 y boca blanca; en fondo oscuro lleva contorno gris claro de 2 px. Sprite de 56×74
píxeles (con espacio arriba para el paracaídas y abajo para las llamas) escalado sin suavizado. Al hacer scroll:
paracaídas de gajos blanco y gris al bajar, jetpack gris con llamas amarillas y naranjas al subir, y estela de
escarcha (chispas blancas y celestes) en ambos casos. Efectos en glifos de píxel (corazones, notas, estrellas,
monedas, z, ?, !) en negro sobre fondo claro y en blanco sobre fondo oscuro.

En celular Astro no flota sobre el catálogo: se posa sobre la barra inferior, a la derecha, y al subir se eleva unos
píxeles con el jetpack antes de volver a posarse. Sus globos salen hacia la izquierda y duran unos segundos.

## Menú

En PC el menú lateral está oculto. La barra superior lleva el botón de tres líneas ("Menú"), la marca, moneda, tema y
carrito; el menú se abre desde la izquierda sobre un velo y se cierra con Esc, el velo o al elegir una opción. En la
portada, antes de empezar a buscar, Astro se detiene, señala a la izquierda con el globo "← Más opciones a la
izquierda" y el botón parpadea en pasos.

Junto a la marca, "Categorías" abre un mega menú (al pasar el cursor o con clic): una columna por categoría con su
conteo, descripción, tres productos y "Ver todo"; a la derecha el destacado de la semana; abajo el catálogo completo,
lo que viene y el buscador. Mismo fondo, borde fino y sombra larga que los paneles.

## Estados y confirmaciones

Toda acción responde a la vista: aviso abajo con acción ("Ver carrito") al agregar; botón que pasa a "Creando tu
cuenta…" y luego tarjeta de confirmación con check que se dibuja; barra fija de compra con miniatura, tono, precio y
botón que cambia a "Agregado ✓".

## Animaciones arcade

Todo en píxeles sin suavizado, con los colores de Astro: jetpack siempre puesto mientras flota (llama de 2–3 px en
reposo; turbo de 9–13 px, más ancho, núcleo blanco y chispas al subir); carrera sobre el subtotal del carrito con
carritos de 13 × 10 px que Astro salta (al pagar se estrella, queda mareada y se reinicia); portátil en el buscador
visto por detrás (nunca la pantalla): manos que teclean sobre la tapa, luz fría en la cara y pausas para pensar; desvanecido por píxeles en la portada. La marca de la
esquina cambia bloque a bloque (2 px) entre sus versiones (`CONFIG.brand`). Con `prefers-reduced-motion` todo queda
quieto en su último estado.
