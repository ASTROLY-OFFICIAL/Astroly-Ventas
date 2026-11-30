// ═══ Catálogo de astroly: la PLANTILLA que tu socio llena ════════════════════════════════════════════════
// Guía paso a paso en CATALOGO.md. Resumen:
//  · Producto nuevo: copia un bloque de PRODUCTS, cambia id (único, sin espacios ni tildes), nombre, categoría (col),
//    precio en pesos y descripción corta. Aparece solo en el catálogo, en la búsqueda y en su categoría.
//  · Fotos reales: guárdalas en assets/img/productos/ y ponlas en "fotos" (la primera es la principal).
//    Si cambian por tono, usa un objeto: fotos: {m: ['blanco-1.jpg', 'blanco-2.jpg'], s: ['grafito-1.jpg']}.
//    Sin fotos se usa la ilustración "art" (sirve mientras llegan las fotos).
//  · Categoría nueva: agrega una línea en COLLECTIONS y usa su key en "col" de los productos.
//  · Tono nuevo: agrégalo en TONES con su nombre y color de muestra. Producto sin variantes: quita "tones".
//  · Etiqueta: badge: 'Nuevo' o 'Destacado' (o el texto corto que quieras). Los que tienen badge salen en Novedades.
//  · Producto destacado de la portada (el que encuentra Astro): CONFIG.promo.id.
// En Shopify todo esto se carga desde el administrador (Productos, Colecciones y el editor del tema).
// Productos, precios y textos de abajo son de ejemplo.

export const CONFIG = {
  store: 'astroly',
  usdRate: 4000,            // 1 USD = 4.000 COP (solo para la vista previa; Shopify Markets lo calcula de verdad)
  defaultCurrency: 'COP',
  // Promoción que se despliega en la portada cuando Astro encuentra el producto. Sin descuentos inventados:
  // si hay una oferta real, ponla en "offer" (por ejemplo "10 % de descuento hasta el domingo").
  // Para cambiarlo pon aquí el id de otro producto; la tarjeta usa su primera foto y lleva a su ficha.
  promo: {id: 'lampara-halo', label: 'Hallazgo de la semana', offer: ''},
  // Nombre de la esquina superior izquierda. Cada "every" milisegundos cambia, píxel a píxel, a la siguiente versión.
  // Para cambiar el subnombre o su logo, edita la segunda línea; para dejar solo astroly, deja una sola versión.
  brand: {every: 7000, versions: [
    {name: 'astroly', logo: 'assets/img/isotipo.svg', invertOnDark: true},
    {name: 'loot', logo: 'assets/img/isotipo-contra.svg', invertOnDark: true}
  ]},
  // Datos legales del vendedor (Ley 1480 de 2011 y Ley 2439 de 2024). Se muestran en el pie, en las políticas
  // (politicas.html) y en la ficha. Lo que quede vacío aparece marcado "por confirmar": no publiques la tienda real
  // hasta llenarlo. Guía completa (interna) en legal/guia-legal-astroly.md de la carpeta del PC.
  legal: {
    razonSocial: 'Dylan Felipe Diaz Valdez', // titular (persona natural), tal como aparece en el RUT
    nit: '1121859430-1',
    direccion: 'Carrera 81H # 54C-49 Sur', // dirección de notificación judicial: solo se muestra en politicas.html
    ciudad: 'Bogotá D.C.',
    correo: 'astrolyofficial@gmail.com', // correo de atención y de datos personales
    telefono: '350 271 7707',  // teléfono o WhatsApp de atención
    horario: '',              // por ejemplo 'lunes a viernes de 8:00 a. m. a 6:00 p. m.'
    direccionDevoluciones: '', // opcional: si queda vacía, la dirección en Colombia se envía por correo al radicar (nunca en China)
    entrega: {min: 10, max: 25}, // días hábiles desde el pago. AliExpress estima 10–20 días calendario a Colombia (mediana,
                                 // nov. 2026); Choice 15–35 y Standard 25–50. Vende solo productos con estimado ≤ 21 días.
    guia: 3,                   // días hábiles máximos para enviar el número de rastreo
    garantiaMeses: 12,         // mínimo legal sin término anunciado: 1 año
    vigencia: ''               // fecha desde la que rigen las políticas, por ejemplo '2026-12-01'
  },
  socials: [
    {key: 'instagram', name: 'Instagram', handle: '@astroly.ventas', url: '#'},
    {key: 'tiktok', name: 'TikTok', handle: '@astroly.ventas', url: '#'},
    {key: 'facebook', name: 'Facebook', handle: 'Astroly Ventas', url: '#'},
    {key: 'whatsapp', name: 'WhatsApp', handle: 'Escríbenos', url: '#'}
  ]
};

// Colecciones: el nicho de hoy es decoración para el hogar, pero la lista está pensada para crecer.
export const COLLECTIONS = [
  {key: 'sala', name: 'Sala', line: 'Piezas para el lugar donde se recibe.', art: 'vase'},
  {key: 'dormitorio', name: 'Dormitorio', line: 'Calma para el final del día.', art: 'cushion'},
  {key: 'mesa', name: 'Cocina y mesa', line: 'Objetos que se usan todos los días.', art: 'bowl'},
  {key: 'luz', name: 'Iluminación', line: 'Luz cálida que cambia una habitación.', art: 'lamp'},
  {key: 'muros', name: 'Muros', line: 'Lo que se cuelga y se mira.', art: 'frame'},
  {key: 'pronto', name: 'Lo que viene', line: 'Nuevas categorías en camino.', art: 'crate', soon: true}
];

// Tonos (variantes de color): clave corta, nombre que ve el cliente y color de la muestra.
export const TONES = {
  m: {name: 'Blanco', color: '#f3f3f3'},
  s: {name: 'Grafito', color: '#2e3136'},
  c: {name: 'Perla', color: '#c8cbd1'},
  p: {name: 'Hueso', color: '#ece6da'}
};

// Plantilla de producto (cópiala dentro de la lista de abajo):
// {id: 'nombre-del-producto', name: 'Nombre del producto', col: 'sala', price: 99000,
//   short: 'Una o dos frases que describan el producto.',
//   fotos: ['assets/img/productos/nombre-del-producto-1.jpg', 'assets/img/productos/nombre-del-producto-2.jpg'],
//   tones: ['m', 's'],          // opcional: quítalo si el producto no tiene variantes de color
//   badge: 'Nuevo'},            // opcional
const RAW = [
  {id: 'jarron-orbita', name: 'Jarrón Órbita', col: 'sala', art: 'vase', price: 129000, tones: ['m', 's', 'c'], badge: 'Nuevo',
    short: 'Cerámica mate de cuello alto para ramas secas o sola sobre la mesa.'},
  {id: 'lampara-halo', name: 'Lámpara Halo', col: 'luz', art: 'lamp', price: 219000, tones: ['m', 's'], badge: 'Nuevo',
    short: 'Pantalla en cúpula y base pesada. Luz cálida y difusa para la mesa de noche.'},
  {id: 'vela-monolito', name: 'Vela Monolito', col: 'dormitorio', art: 'candle', price: 49000, tones: ['p', 's'],
    short: 'Vela geométrica de cera de soya en un bloque de líneas limpias.'},
  {id: 'marco-umbral', name: 'Marco Umbral', col: 'muros', art: 'frame', price: 89000, tones: ['s', 'm'],
    short: 'Marco de perfil delgado para láminas, fotos o un espejo pequeño.'},
  {id: 'reloj-eclipse', name: 'Reloj Eclipse', col: 'muros', art: 'clock', price: 159000, tones: ['m', 's', 'c'],
    short: 'Reloj de pared silencioso con esfera limpia y agujas finas.'},
  {id: 'cojin-nube', name: 'Cojín Nube', col: 'dormitorio', art: 'cushion', price: 69000, tones: ['p', 'c', 's'],
    short: 'Funda de textura suave con relleno firme que mantiene la forma.'},
  {id: 'espejo-portal', name: 'Espejo Portal', col: 'sala', art: 'mirror', price: 249000, tones: ['c', 's'], badge: 'Destacado',
    short: 'Espejo en arco con marco metálico. Abre y amplía cualquier pared.'},
  {id: 'maceta-cubo', name: 'Maceta Cubo', col: 'sala', art: 'plant', price: 79000, tones: ['m', 's', 'p'],
    short: 'Maceta de concreto con plato oculto para plantas de interior.'},
  {id: 'cuenco-luna', name: 'Cuenco Luna', col: 'mesa', art: 'bowl', price: 59000, tones: ['m', 'p', 's'],
    short: 'Cuenco de cerámica para frutas, llaves o como pieza central.'},
  {id: 'escultura-prisma', name: 'Escultura Prisma', col: 'sala', art: 'sculpture', price: 139000, tones: ['s', 'm'],
    short: 'Pieza de autor en formas apiladas para estantes y consolas.'},
  {id: 'repisa-linea', name: 'Repisa Línea', col: 'muros', art: 'shelf', price: 119000, tones: ['c', 's', 'm'],
    short: 'Repisa flotante de fijación oculta para libros y objetos.'},
  {id: 'difusor-bruma', name: 'Difusor Bruma', col: 'dormitorio', art: 'diffuser', price: 99000, tones: ['m', 's'], badge: 'Nuevo',
    short: 'Difusor de aroma con varillas y frasco de vidrio esmerilado.'},
  {id: 'bandeja-plano', name: 'Bandeja Plano', col: 'mesa', art: 'tray', price: 75000, tones: ['s', 'c', 'p'],
    short: 'Bandeja de borde bajo para servir u ordenar la entrada.'},
  {id: 'lampara-pilar', name: 'Lámpara Pilar', col: 'luz', art: 'pillar', price: 289000, tones: ['m', 's'],
    short: 'Lámpara de piso en columna con luz hacia arriba.'}
];

// Completa lo opcional para que el resto de la tienda no tenga que preguntar: un producto sin variantes queda con
// el tono único "u" (no se muestran muestras de color) y sin fotos usa su ilustración.
TONES.u = {name: 'Único', color: 'transparent'};
export const PRODUCTS = RAW.map(p => ({...p, tones: p.tones?.length ? p.tones : ['u'], fotos: p.fotos || []}));
export const TONE_NAMES = Object.fromEntries(Object.entries(TONES).map(([k, t]) => [k, t.name]));
export const hasTones = p => !(p.tones.length === 1 && p.tones[0] === 'u');
// Fotos del producto para un tono (lista vacía si todavía no tiene fotos reales).
export function photosOf(p, tone) {
  const f = p.fotos;
  if (Array.isArray(f)) return f;
  return f[tone] || Object.values(f)[0] || [];
}

export const byId = id => PRODUCTS.find(p => p.id === id);
export const collectionName = key => COLLECTIONS.find(c => c.key === key)?.name || '';
