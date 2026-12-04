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
- **Navegación:** en PC, barra superior con botón de tres líneas ("Menú"), marca, moneda, tema y carrito. En el tema
  de Shopify (2026-12-03, pedido de Santiago) el menú lateral (Inicio, Categoría, Tú, Carrito) queda **abierto y fijo**
  por defecto; el botón lo oculta y el navegador recuerda la elección. Astro solo señala el menú si está oculto.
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
- **Catálogo en Shopify (2026-12-03):** barra de filtros pequeña en la cabecera (Categoría, Precio, Ordenar y "Quitar
  filtros"). Lo elegido en el gran menú ya no oculta lo demás: va primero ("Primero: X") y después el resto del catálogo.
  La fila "Novedades" pasó a "Promociones": solo aparece si algún producto tiene precio de comparación real.
  Ficha con bloque "Características" desde el metacampo `custom.caracteristicas` (lista "Dato: valor").
  El gran menú "Categorías" se abre y se cierra solo con clic (2026-12-04: al pasar el cursor se abría sin querer).
- **Componentes de tienda:** mega menú "Categorías" en la barra superior de PC (no en la página de cuenta) (todas las categorías con productos,
  el destacado, catálogo completo y buscador; en celular hace ese papel el panel Categoría), tarjeta de producto,
  panel lateral del carrito, barra fija de compra en la ficha (aparece al pasar el botón de añadir) y migas de pan
  en ficha (Inicio / Catálogo / categoría / producto), carrito y cuenta.
- **Legal (Ley 1480, Ley 2439 de 2024, Ley 1581):** textos y datos en `assets/js/legal.js` y `CONFIG.legal`. Páginas
  `politicas.html` (términos, envíos, retracto, garantías, datos) y `quejas.html` (radicado AST-fecha-hora y
  seguimiento). El pie lleva datos del vendedor, políticas y enlace a la SIC; la ficha muestra plazo, impuestos
  incluidos, retracto de 5 días hábiles y garantía (mínimo 1 año); la cuenta exige autorización de datos sin marcar
  y la publicidad va en casilla aparte. Precios siempre con impuestos incluidos. Guía interna en `C:\ASTROLY\TIENDA\legal\`.
- **Cuenta:** no se pide documento de identidad (Santiago: datos muy personales). Al crearla aparece una tarjeta de
  confirmación ("¡Tu cuenta quedó creada!") con "Seguir comprando" e "Ir a pagar" si hay productos; las siguientes
  veces dice "Tus datos quedaron actualizados". El botón cambia entre "Crear mi cuenta" y "Guardar cambios" y hay
  "Cerrar sesión". Al agregar al carrito sale un aviso con "Ver carrito".

## Pendientes

- **Matrícula mercantil de Dylan** (titular) antes de vender; luego revisar inscripción en el RIT de Bogotá. Revisar los
  textos de `legal.js` con un abogado cuando se pueda.
- Usuarios reales de redes sociales (hoy `@astroly.ventas` es provisional).
- Características: los 151 productos ya las tienen. Las de 19 salen de sus fotos y de otros vendedores, sin medidas
  cuando no había una fuente fiable; confirmarlas con el proveedor cuando se pueda.
- Set de aceite y condimentos: su portada es una foto de catálogo que Santiago halló en otros almacenes; cambiarla por
  una foto propia o del proveedor cuando haya.
- Conversión a tema de Shopify, Markets (COP/USD) y checkout.

## Registro de sesiones

- **2026-12-04 · Santiago · tema y catálogo de Shopify (no está en este repo):** el gran menú abre solo con clic
  (publicado). Características para los 19 que faltaban, sacadas de sus fotos, del texto del proveedor
  y de otros vendedores (Mercado Libre no deja leer sus páginas). Las fotos confirman que 4 fichas describen otro
  producto (espejo de maquillaje LED, chimenea de bioetanol, organizador para carro, pelador eléctrico) y 2 tienen
  frases erradas (canasta colgante, zapatero de aros); con el sí de Santiago se corrigieron títulos y textos.
  El organizador para carro pasó a la colección Orden en casa, como eligió Santiago (en el gran menú, grupo
  Organizadores; publicado con su sí). El set de aceite tenía de portada
  una captura de Google y el proveedor no tiene otra foto; Santiago halló la foto de catálogo en fondo blanco y quedó de
  portada; la captura de Google se quitó del producto con su sí (sigue en Archivos de Shopify).
- **2026-12-03 · Santiago · tema de Shopify (no está en este repo):** menú lateral abierto y ocultable, filtros
  simples, gran menú que prioriza lo elegido, Promociones en lugar de Novedades y "Características" en la ficha
  (132 productos, solo con datos del proveedor). Publicado con el sí de Santiago. Cuentas: Shopify pide correo y
  código de 6 dígitos, sin contraseña; la clave de la tienda no influye. Sin datos: cesto ropa sucia, cortina, dispensador
  de agua, 2 astronautas, lámpara geométrica, lámpara UV, 4 organizadores, repisa 2 niveles, mouse pad, set de
  aceite y zapatero redondo. Revisar si son otro producto: espejo flexible, mini chimenea (etanol), organizador de
  documentos (el del proveedor es para carro) y pelador (el del proveedor es eléctrico).
- **2026-12-02 · Santiago · portadas del catálogo de Shopify (no está en este repo):** regla nueva: toda portada
  va en fondo blanco (mínimo 2 fotos por producto, la portada sí o sí). 43 de 151 no tenían; 34 se arreglaron gratis
  con el editor de imágenes de Shopify (fondo blanco, recorte y pincel blanco para borrar textos, manos y logos).
  Pendientes 8 sin foto aprovechable: ollas 13 pzas, recipientes x6, tapete escurridor, picatodo, proyectora,
  perchero 5 niveles, dispensador de granos y espejo flexible. «Lámpara de corazón» pasó a
  «Lámpara UV para uñas en forma de corazón» (colección Baño). Zapatero redondo: foto de 225 px, falta una más grande.
  Lámpara con palanca: portada sacada de un cuadro de su GIF; el GIF sigue como 2.ª foto.
  Detalle en `fotos-productos/portadas-blancas.md`.
- **2026-12-02 · Santiago · catálogo de Shopify (no está en este repo):** catálogo llevado a 151 productos activos,
  como pidió Santiago («ya después miraremos cuáles tienen defectos»). 52 productos nuevos de Dropi (organizadores,
  lámparas, decoración, baño, tocador y cocina) creados con textos y precio de Astroly, publicados en la vista previa
  y vinculados en Dropify; tipo de producto restaurado. Precio con la misma regla: sugerido de Dropi con piso de unos
  15.000 de ganancia neta (13 quedaron en el piso). No se revisaron reseñas una por una: Santiago revisará defectos.
  Detalle en la carpeta del proyecto `dropi/tanda-150.md`.
- **2026-12-02 · Santiago · tema de Shopify (no está en este repo):** Santiago aprobó los 50 candidatos de Dropi.
  Se crearon, se publicaron en la vista previa (tienda aún con contraseña) y se vincularon en Dropify con título,
  descripción y precio de Astroly; luego se restauró el tipo de producto para que vuelvan a sus colecciones. Las
  cucharas quedaron en borrador porque la foto de Dropi está rota. 39 de los 50 quedaron por encima del precio sugerido
  de Dropi con la fórmula de margen. Tipos del mega menú ampliados (Cuchillos, Tablas, Ollas, Café y bebidas, Gorras,
  Cestas…), publicados con el visto bueno de Santiago. Precios de los nuevos bajados al sugerido de Dropi con
  un piso de unos 15.000 de ganancia neta por pedido (regla elegida por Santiago: bajar pero con ganancia razonable).
- **2026-12-01 · Santiago · tema de Shopify (no está en este repo):** 46 productos de Dropi conectados por Dropify y
  publicados como vista previa (tienda aún con contraseña), con portadas de fondo blanco. Tema publicado con: catálogo
  agrupado por categoría A–Z sin filtros (Santiago dirá luego cómo los quiere), mega menú con tipos simples, zoom en la
  tarjeta completa, ficha con todo abierto y destacado de portada por estrategia (más stock y sin ventas: bolsas al
  vacío). Pendiente: medidas y materiales (la API de Dropi no los trae) y elegir de la lista de 50 candidatos nuevos.
- **2026-11-29 · Santiago · misma rama (3.ª tanda):** se venderá como persona natural (un socio titular; el otro por
  contrato de cuentas en participación). La dirección de notificación va solo en `politicas.html`, no en el pie.
  Pendiente: matrícula mercantil y RUT del titular para cargar nombre y NIT.
- **2026-11-29 · Santiago · misma rama (2.ª tanda):** contacto de atención (correo y celular de la marca), plazo de
  entrega 10–25 días hábiles según estimados de AliExpress a Colombia y garantía en el mínimo legal (1 año). Las
  devoluciones llegan a una dirección en Colombia que se indica por correo; Astroly luego reclama a AliExpress.
  Pendiente: razón social/NIT (SAS en trámite) y dirección de notificación.
- **2026-11-29 · Santiago · rama `claude/project-thread-xcjugv`:** pendientes legales tras investigar la norma
  colombiana: páginas de políticas y de quejas con radicado, pie con datos del vendedor y SIC, autorización de datos en
  la cuenta, plazo/retracto/garantía en la ficha y "impuestos incluidos" en carrito. Se corrigió "No compartimos tus
  datos" (falso: se comparten con pasarela, transportadora y proveedor). Pendiente: llenar `CONFIG.legal` y revisión
  de un abogado.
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

## Historia resumida

- **2026-11-28 (rama `diseno-v2`):** vuelta al diseño v2, Astro como estrellita de 8 bits y catálogo denso tipo marketplace; se retiraron la lámpara luna, el gato y three.js.
- **2026-11-26 a 11-27:** primera versión y rediseño v2 (PR #1, Vercel); pruebas de paleta marfil y zafiro, portada con lámpara 3D y mascota gato; se creó este sistema de memoria.
