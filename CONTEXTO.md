# Contexto compartido de la tienda astroly

Memoria del proyecto. Se lee al empezar y se actualiza al terminar cada tarea (reglas en `AGENTS.md`).

## Qué es

Tienda en línea de dropshipping de Santiago y su socio, bajo la marca Astroly. En la web se llama solo **astroly**;
en redes es **astroly ventas**. Nicho inicial: productos decorativos para el hogar, sin que la tienda se vea limitada
a eso. Mercado: Colombia, en español, precios en COP o USD a elección del cliente, pago en línea con precio fijo
(no cotizaciones).

## Estado actual

- Prototipo estático (HTML, CSS y módulos JS) listo para convertirse en tema de Shopify (Online Store 2.0).
  La cuenta de Shopify ya existe. Ver "Paso a Shopify" en `README.md`.
- El diseño del PR 12 ya está portado a un tema de Shopify en `shopify/` y subido a la tienda como tema aparte, sin
  publicar: "Astroly loot · PR 12". El borrador del socio ("astroly-ventas-shopify-2026-11-27") y el tema en vivo
  (Horizon) no se tocaron.
- Publicado en https://astrolytienda.vercel.app. Desde que el repositorio pasó a una organización privada, Vercel
  (plan Hobby) ya no despliega solo desde `main`: se publica a mano con `vercel --prod` desde `C:\ASTROLY\TIENDA`.
- Repositorio privado dentro de una organización; el socio colabora con su propia cuenta.
- Páginas: inicio + catálogo (`index.html`), producto, carrito y cuenta.

## Decisiones vigentes

- **Sistema de diseño de la v2** (decidido por Santiago el 2026-11-27 tras probar otras paletas): lienzo gris
  `#979797` (negro en tema noche), texto negro, bandas invertidas, vidrio y tarjetas de producto blancas. Desde el
  2026-11-28 con esquinas menos curvas (tarjetas de 8 px, botones y chips de 6–8 px) y densidad de tienda grande tipo
  Temu o AliExpress: 6 columnas en escritorio y 2 en celular, tarjetas juntas, nombre en dos líneas, precio
  destacado, barra de búsqueda y filtros fija al bajar y carga continua al llegar al final. Detalle en `DESIGN.md`.
  Las paletas marfil/negro/turquesa y zafiro/perla/brasa, la lámpara luna 3D y el gato se descartaron; están en el
  historial de git si se quieren retomar.
- **Catálogo primero:** textos cortos y títulos pequeños; sin palabras gigantes de fondo. Del kit de Astroly se
  usan tipografías (Urbanist, Geist Mono), color monocromo y efectos (vidrio, movimiento); no su composición de landing.
- **Navegación:** en PC, barra superior con botón de tres líneas ("Menú"), marca, moneda, tema y carrito; el menú
  lateral (Inicio, Categoría, Tú, Carrito) está oculto y se abre desde la izquierda. En la portada, antes de buscar en
  las cajas, Astro señala a la izquierda y dice "Más opciones a la izquierda" mientras el botón parpadea (solo PC).
  En celular, barra inferior con las mismas cuatro opciones.
- **Catálogo:** esquinas totalmente rectas (solo la sección del catálogo); en PC tarjetas ~30 % más grandes (unos
  250 px de ancho, 5 columnas a 1440 px). Plantilla para el socio en `data.js` con fotos reales, tonos y categorías
  propias; guía en `CATALOGO.md`.
- **Portada compacta y general:** título "Encuentra lo que buscas" (no encierra la tienda en un nicho) y, a la derecha,
  una escena en 8 bits (`assets/js/escena.js`): Astro busca en tres cajas y de la tercera sale el producto destacado
  con su foto real (o su ilustración si aún no tiene fotos), en un recuadro blanco de borde negro; se despliega la
  tarjeta de promoción con la imagen y el botón "Ver producto" (`CONFIG.promo` en `data.js`: producto, etiqueta y
  oferta opcional; no se inventan descuentos). Ya no hay tarjeta de redes ni intro 3D del isotipo; las redes están en el pie.
- **Mascota: Astro, una estrellita de 8 bits** (elegida por Santiago entre estrellita, cubito y gotita), en
  `assets/js/mascota.js`. Totalmente negra con ojos blancos; sus puntas son cabeza, brazos y piernas. No sale mientras
  se ve la escena de la portada. Al bajar flota a la derecha; al hacer scroll se vuelve estrella fugaz con estela de
  escarcha: con paracaídas si bajas y con jetpack si subes. Se sienta sobre el pie y en el carrito vacío. Reacciona a
  lo que hace el cliente, sigue el cursor con la mirada, a los 14 s sin actividad une estrellas y a los 30 s se duerme.
- Móvil según las reglas compactas de Astroly: portada en una pantalla (la promoción se despliega encima de la escena,
  sin hueco reservado), cuadrícula de 2 columnas, filtros en una sola fila deslizable (categoría | precio | tono),
  relacionados en carrusel horizontal, formularios de cuenta en pares de campos, márgenes de 16 px. Astro es el único
  elemento flotante: en celular se posa sobre la barra inferior (sobre Carrito) y se eleva un poco con el jetpack al
  subir, para no tapar productos ni botones.
- **Animaciones arcade continuas** (`assets/js/arcade.js` y `mascota.js`): mientras flota, Astro lleva siempre el
  jetpack (llama corta en reposo, turbo con núcleo blanco y chispas al subir, paracaídas al bajar). Sobre el subtotal
  del carrito (panel y página) corre y salta carritos de compras; al pagar se estrella con uno. Al abrir el buscador
  saca un portátil y escribe sin mostrar la pantalla (tapa vista por detrás con el isotipo contrario, luz de la
  pantalla en la cara, pausas para pensar; más rápido si el cliente escribe, ? si no hay resultados). En la
  portada se desvanece píxel a píxel después de encontrar el producto destacado.
- **Nombre de la esquina:** alterna cada 7 s, con un cambio arcade bloque a bloque, entre "astroly" y el subnombre
  "loot" con el isotipo contrario (círculo lleno con el triángulo calado: figura y fondo invertidos del original,
  `assets/img/isotipo-contra.svg`). Ambos aprobados por Santiago. Se edita en `CONFIG.brand` de `data.js`.
- **Márgenes:** el mismo espacio a izquierda y derecha en PC (el carril de la mascota también a la izquierda).
- **Menú en PC:** además del botón, se abre al llevar el cursor al borde izquierdo y se cierra al sacarlo del menú.
- **Componentes de tienda:** mega menú "Categorías" en la barra superior de PC (no en la página de cuenta) (todas las categorías con productos,
  el destacado, catálogo completo y buscador; en celular hace ese papel el panel Categoría), tarjeta de producto,
  panel lateral del carrito, barra fija de compra en la ficha (aparece al pasar el botón de añadir) y migas de pan
  en ficha (Inicio / Catálogo / categoría / producto), carrito y cuenta.
- **Cuenta:** no se pide documento de identidad (Santiago: datos muy personales). Al crearla aparece una tarjeta de
  confirmación ("¡Tu cuenta quedó creada!") con "Seguir comprando" e "Ir a pagar" si hay productos; las siguientes
  veces dice "Tus datos quedaron actualizados". El botón cambia entre "Crear mi cuenta" y "Guardar cambios" y hay
  "Cerrar sesión". Al agregar al carrito sale un aviso con "Ver carrito".

## Pendientes

- Usuarios reales de redes sociales (hoy `@astroly.ventas` es provisional).
- Productos, fotos, precios y textos reales (los carga el socio).
- Tema de Shopify: cargar productos reales (con eso desaparecen los de ejemplo), revisar la ficha y el carrito con
  productos reales, decidir si se publica. Markets (USD) queda pendiente: el tema muestra solo COP.

## Registro de sesiones

- **2026-12-01 · Santiago · misma rama (4.ª tanda):** meta nueva: 50 productos con Dropi y luego más de 100 con otros
  proveedores. Reseñas: se leen de Mercado Libre con Composio `FIRECRAWL_SEARCH` («site:mercadolibre.com.co …
  calificación opiniones»); son de productos iguales o parecidos, no del proveedor de Dropi. Mejor calificados:
  especiero giratorio 4,8, perchero ajustable 4,8, termómetro 4,7, utensilios de silicona 4,7. Flojos: mandolina 3,9 y
  lámpara parlante RGB 4,0 (se recomendó cambiarlos). Se crearon 4 más: frascos herméticos para condimentos (2010622),
  mezclador de pancakes (229667), dispensador de jabón con esponjero (1735787), caja para relojes y gafas (2084113).
  Catálogo: 35. El token de Dropi se revocó cuando Santiago generó uno nuevo; tras reconectar hay que abrir un hilo
  nuevo porque los conectores se cargan al inicio. Detalle para seguir: `/mnt/project-files/dropi/handoff-catalogo-50.md`.

- **2026-12-01 · Santiago · misma rama (4.ª tanda):** meta de catálogo: 30 a 40 productos (unos 8 por colección).
  Se crearon 13 productos más de Dropi en borrador, con el estilo de fichas acordado, precio = (costo + 33.000) / 0,959
  redondeado hacia arriba a x.900, y siempre por debajo o cerca del sugerido de Dropi. Cocina: contenedores herméticos
  x7 (2222594), escurridor de pared 3 niveles (2194773), escurridor plegable (621319), especiero magnético (1676723),
  especiero giratorio de vidrio (905591). Baño: esquinero de ducha (875971). Orden en casa: perchero esquinero
  (1841553), perchero ajustable 1,80 m (453350), mini caja de joyas (1635024). Escritorio: lámpara articulada LED
  (1862964). Decoración: proyector atardecer (650071), lámpara parlante astronauta (1913707), lámpara parlante RGB
  (1972815). Para las lámparas se añadió una fuente nueva a las colecciones: tipo «Lámparas decorativas» en
  decoración y «Lámparas de escritorio» en escritorio y cables. Dropi no publica reseñas ni calificaciones; se eligió
  por margen y stock alto. Catálogo: 27 de Dropi + 4 de AliExpress = 31.

- **2026-12-01 · Santiago · misma rama (4.ª tanda):** estilo de fichas «efecto wow» (pedido de Santiago, corregido):
  abre con una pregunta en negrita sobre el problema que resuelve («¿No sabes cómo organizar tus zapatos?», «¿Tu baño es
  pequeño o solo necesita organización?»), sigue con tres viñetas puntuales sobre el producto y el espacio donde se usa, y
  no menciona personas concretas (ni hijos, ni abuelos); si hace falta, se habla de «tú» o «los demás». Cierra con la línea «Se despacha desde bodega en Colombia». Sin medidas ni materiales que no estén
  confirmados. Se aplicó a los 14 productos de Dropi y aplica a todo producto nuevo. La API de Dropi solo entrega una
  foto por producto; las fotos extra hay que bajarlas del panel de Dropi o pedírselas al proveedor.

- **2026-12-01 · Santiago · misma rama (4.ª tanda):** el texto de envío de la ficha (`shopify/templates/product.json`
  y el tema sin publicar 189544431801) pasa a «se despacha desde una bodega en Colombia, 2 a 5 días hábiles en ciudades
  principales». Los 4 productos `aliexpress-recomendado` conservan el texto «desde el exterior, 2 a 4 semanas» con el
  metacampo `custom.envio`. El plazo de 2 a 5 días es una estimación, no un dato de Dropi: confirmarlo con los primeros
  pedidos.

- **2026-12-01 · Santiago · misma rama (4.ª tanda):** con el visto bueno de Dylan se eliminaron de Shopify los 43
  borradores de AliExpress que no salían rentables (incluida la funda de cojín pendiente de validar). Quedan 14 productos
  de Dropi (etiqueta `dropi`), 4 de AliExpress con etiqueta `aliexpress-recomendado` (precios por variante aún por
  confirmar) y el producto archivado de prueba interna. DSers puede seguir mostrándolos como importados. Idea abierta:
  combos o kits de Dropi para repartir un solo flete.

- **2026-11-30 · Santiago · misma rama (4.ª tanda):** precios. El envío de AliExpress (DSers) a Colombia sale entre
  10 y 15 USD por unidad, así que los 47 borradores de AliExpress no compiten y quedan en borrador sin tocar. Se pasa a
  Dropi como proveedor principal (bodega en Colombia, contra entrega). Flete con recaudo a Bogotá, Medellín, Cali y
  Barranquilla: 14.000 a 18.000 COP con Envía, más ~4 % de comisión. Regla para escoger en Dropi: el precio sugerido
  menos el del proveedor debe dar unos 32.000 COP o más, para dejar ~15.000 de ganancia. Se crearon 14 productos de
  Dropi en Shopify como borrador (etiqueta `dropi` y `dropi-<id>`, SKU `DROPI-<id>`, costo cargado, sin inventario
  rastreado). La app de Shopify que probó Santiago parece ser la de Dropi España y no reconoce la cuenta; mientras
  tanto los pedidos se registran a mano en Dropi. Pendiente: el texto de envío de la plantilla de producto del tema
  dice "desde el exterior, 2 a 4 semanas" y no aplica a Dropi.
- **2026-11-30 · Santiago · misma rama (3.ª tanda):** Santiago y Dylan (el socio) arrancan con AliExpress (DSers).
  Dylan cargó 46 productos en borrador. Se tradujeron 4 que estaban en inglés, se crearon 5 colecciones automáticas
  por tipo de producto (cocina, baño, escritorio y cables, orden en casa, decoración) y la ficha dice por defecto
  que la entrega tarda 2 a 4 semanas. La tarifa de envío no se pudo cambiar por API: se edita a mano en Shopify.
- **2026-11-29 · Santiago · misma rama (2.ª tanda):** punto 4 del plan (atención y devoluciones). Guía de atención
  en un documento de Claude Docs ("Astroly · Guía de atención y devoluciones"): atienden Santiago y el socio por
  turnos, por correo y WhatsApp, lunes a sábado de 9 a. m. a 6 p. m.; flujo de pedido, radicados, incidencias y
  plantillas. El formulario de Contacto del tema pide ahora motivo y número de pedido.
- **2026-11-29 · Santiago · rama `claude/project-thread-g4km4o`:** el diseño del PR 12 pasa a tema de Shopify
  (`shopify/`). Los mismos módulos JS leen los datos de un bloque JSON que arma Liquid (`snippets/astroly-datos.liquid`);
  se cargan con un import map (`astroly/*.js`) porque las rutas relativas no funcionan desde el CDN de Shopify, y las
  fuentes se declaran en el layout con `asset_url`. El carrito usa la Ajax API de Shopify y el pago va al checkout
  de Shopify. Sin productos en la tienda se muestran los 14 de ejemplo (no se pueden pagar) y su ficha se arma en el
  navegador sobre la página 404. Solo COP; "Tú" lleva a las cuentas de cliente de Shopify. Subido como tema aparte
  "Astroly loot · PR 12", sin publicar.
- **2026-11-28 · Santiago · misma rama (6.ª tanda):** a quienes probaron la web el fondo gris les pareció soso. Se
  propusieron tres paletas (blanco hueso; blanco hueso + lima; azul cielo + cobalto) y se dejó lista en la rama la
  recomendada, blanco hueso con acento lima. Santiago eligió la B (PR #11) y pidió más lima: botones al pasar el
  cursor, corazones de favoritos, botones "Agregado", enlaces, mega menú, avisos y la creación y confirmación de la
  cuenta (barra rayada lima mientras se crea, franja y check lima al terminar).
- **2026-11-28 · Santiago · misma rama (5.ª tanda, tras integrar #8):** se quita el documento de identidad de la
  cuenta; mega menú en PC, barra fija de compra en la ficha y migas de pan completas; confirmación de cuenta creada
  o actualizada, cierre de sesión y aviso "agregado al carrito" con acceso al carrito. Corrección tras integrar #9: la barra
  superior de PC quedaba encima del buscador (subía de capa para el mega menú); ahora solo sube con el mega menú
  abierto. El mega menú no aparece en la página de cuenta.
- **2026-11-28 · Santiago · rama `claude/project-thread-vrsk0x` (3.ª tanda, tras integrar #6):** animaciones arcade
  continuas (jetpack permanente con turbo, carrera de carritos con choque al pagar, Astro con computador en el
  buscador, desvanecido en la portada), nombre de la esquina con cambio a subnombre y logo contrario, márgenes iguales
  y menú que se abre desde el borde izquierdo. Pendiente: elegir subnombre y logo definitivos.
- **2026-11-28 · Santiago · misma rama (4.ª tanda):** el logo contrario queda aprobado; el subnombre sigue por
  decidir (Santiago pide algo directo a las ventas, pegajoso, puede ser en inglés). El portátil del buscador ya no
  muestra la pantalla. Santiago elige "loot" como subnombre definitivo y se integra el PR #8.
- **2026-11-28 · Santiago · misma rama (2.ª tanda):** menú oculto en PC con botón de tres líneas y Astro avisando en la
  portada; catálogo con esquinas rectas y tarjetas 30 % más grandes en PC; el producto destacado sale de la caja con
  su imagen real y la tarjeta lleva "Ver producto"; `data.js` pasa a ser plantilla (fotos, tonos, producto sin
  variantes) con guía `CATALOGO.md`. Astro solo saluda al llegar en la portada.
- **2026-11-28 · Santiago · rama `claude/project-thread-vrsk0x` (pulido final):** revisión de inicio, ficha, carrito y
  cuenta en PC y 390×844, claro y noche. Móvil más compacto: Astro posada sobre la barra inferior, promoción encima de la
  escena, filtros en una fila, relacionados en carrusel, cuenta en dos columnas; carrito vacío más corto y con el globo
  junto a Astro; se corrigió un desborde de 2 px en la cuenta. Pendiente: pasarlo al tema de Shopify.
- **2026-11-28 · Santiago · rama `diseno-v2` (2.ª tanda):** catálogo más denso tipo marketplace y esquinas menos
  curvas; Astro pasa a negra con ojos blancos, sin hilo: escarcha, paracaídas al bajar y jetpack al subir; portada
  compacta con título general y escena 8 bits de las cajas con la promoción. Se retiraron `hero3d.js` y three.js.
  El tema de Shopify del socio (1.1.0, zafiro) todavía no tiene estos cambios.
- **2026-11-28 · Santiago · rama `diseno-v2`:** vuelta al sistema de diseño de la v2 (gris/negro, vidrio, bordes
  redondeados, portada con tarjeta de redes e intro del isotipo). La mascota pasa a ser Astro, una estrellita de
  8 bits que cuelga de su hilo. Se quitaron la lámpara luna, el panel de cifras y el gato.
- **2026-11-27 · Santiago · rama `portada-zafiro` (2.ª tanda):** la lámpara pasa a ser una lámpara luna realista
  (texturas de relieve, cráteres y brillo propias en `assets/img/luna-*.jpg`, base de madera, halo cálido); panel de
  datos con recuadro de fondo y números que suben; gato en 8 bits naranja brasa con collar perla y contorno grueso
  (mismas reacciones, efectos en píxeles); menú en zafiro sobre una página más oscura y logo en blanco perla. Por decisión de Santiago, el panel de cifras
  queda oculto (`showStats: false` en `data.js`) hasta tener ventas y reseñas reales.
- **2026-11-27 · Santiago · rama `portada-zafiro`:** portada nueva con la lámpara 3D mate (levita, se desarma en
  esquema de piezas, pop-out) y ventas/calificación de ejemplo; paleta zafiro profundo / blanco perla / naranja brasa;
  la araña se reemplazó por un gato de casa en vector (elegido por Santiago entre mochi, gato y planetita). Se retiró la
  intro 3D del isotipo (`hero3d.js`).
- **2026-11-27 · Santiago · rama `paleta-marfil`:** paleta marfil antiguo / negro piano / turquesa surf en todos los
  elementos y en la mascota; esquinas rectas (2–4 px); barra lateral en negro piano. Se agregó este sistema de
  memoria (`AGENTS.md`, `CONTEXTO.md`, `CONTRIBUTING.md`, plantillas) copiado del landing de Astroly.
- **2026-11-26 · Santiago · PR #1 (integrado):** rediseño v2: catálogo tipo tienda, barra lateral, página de cuenta,
  portada compacta, mascota más gruesa con hilo de telaraña. Publicado en Vercel.
- **2026-11-26 · Santiago:** primera versión (inicio y catálogo en un recorrido, ficha, carrito, mascota e intro 3D).

## Historia resumida

(Vacío por ahora.)
