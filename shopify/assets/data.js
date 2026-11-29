// ═══ Catálogo de astroly en Shopify ══════════════════════════════════════════════════════════════════════
// Los productos, colecciones, el carrito y la configuración llegan desde Shopify en el bloque JSON #astroly-data
// (snippets/astroly-datos.liquid). Todo se carga desde el administrador: Productos, Colecciones y el editor del tema.
//  · Categoría de un producto: su primera colección (sin contar "all" ni "frontpage").
//  · Tonos: las variantes del producto. El color de la muestra sale de la muestra (swatch) de la opción en Shopify.
//  · Etiqueta "Nuevo" o "Destacado": una etiqueta (tag) del producto con ese texto. Salen primero en Novedades.
//  · Producto destacado de la portada (el que encuentra Astro): Personalizar tema → Configuración del tema → Portada.
// Mientras la tienda no tenga productos activos se muestran los productos de EJEMPLO de abajo, solo para revisar el
// diseño: no se pueden pagar y desaparecen solos en cuanto haya un producto real.

const SRC = (() => { try { return JSON.parse(document.getElementById('astroly-data')?.textContent || '{}'); } catch { return {}; } })();
const asset = f => (SRC.assets || {})[f] || new URL(f, import.meta.url).href;

export const R = {
  home: SRC.routes?.root || '/',
  cart: SRC.routes?.cart || '/cart',
  account: SRC.routes?.account || '/account',
  checkout: '/checkout',
  catalog: (cat, q) => `${SRC.routes?.root || '/'}${cat && cat !== 'todo' ? `?cat=${encodeURIComponent(cat)}` : q ? `?q=${encodeURIComponent(q)}` : ''}#catalogo`,
  product: (p, tone) => p.demo ? `/products/${p.id}${tone && tone !== 'u' ? `?tono=${tone}` : ''}`
    : `${p.url}${tone && tone !== 'u' && p.vid?.[tone] ? `?variant=${p.vid[tone]}` : ''}`,
  variantTone: (p, variantId) => Object.keys(p.vid || {}).find(k => String(p.vid[k]) === String(variantId))
};

export const CONFIG = {
  store: SRC.shop?.name || 'astroly',
  defaultCurrency: 'COP',
  currencies: ['COP'],
  promo: SRC.promo || {id: '', label: 'Hallazgo de la semana', offer: ''},
  brand: {every: SRC.brand?.every || 7000, versions: [
    {name: 'astroly', logo: asset('isotipo.svg'), invertOnDark: true},
    ...(SRC.brand?.alt ? [{name: SRC.brand.alt, logo: asset('isotipo-contra.svg'), invertOnDark: true}] : [])
  ]},
  socials: (SRC.socials || []).filter(s => s.url),
  policies: SRC.policies || [],
  contact: SRC.contact || '',
  authority: SRC.authority || {name: 'Superintendencia de Industria y Comercio', url: 'https://www.sic.gov.co'},
  asset
};

export const TONES = {
  m: {name: 'Blanco', color: '#f3f3f3'},
  s: {name: 'Grafito', color: '#2e3136'},
  c: {name: 'Perla', color: '#c8cbd1'},
  p: {name: 'Hueso', color: '#ece6da'},
  u: {name: 'Único', color: 'transparent'}
};

// Productos de ejemplo (solo mientras no haya productos reales en Shopify).
const DEMO_COLLECTIONS = [
  {key: 'sala', name: 'Sala', line: 'Piezas para el lugar donde se recibe.', art: 'vase'},
  {key: 'dormitorio', name: 'Dormitorio', line: 'Calma para el final del día.', art: 'cushion'},
  {key: 'mesa', name: 'Cocina y mesa', line: 'Objetos que se usan todos los días.', art: 'bowl'},
  {key: 'luz', name: 'Iluminación', line: 'Luz cálida que cambia una habitación.', art: 'lamp'},
  {key: 'muros', name: 'Muros', line: 'Lo que se cuelga y se mira.', art: 'frame'}
];
const DEMO = [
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
].map(p => ({...p, demo: true, fotos: [], desc: `${p.short} Producto de ejemplo: aquí va la descripción completa.`}));

const slug = s => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x';
// Productos reales de Shopify → misma forma que usa el resto de la tienda.
const ARTS = ['vase', 'lamp', 'frame', 'cushion', 'bowl', 'shelf', 'tray', 'plant'];
function fromShopify(sp) {
  const multi = sp.variants.length > 1;
  const tones = [], prices = {}, vid = {}, fotos = {}, avail = {};
  for (const v of sp.variants) {
    const key = multi ? `t-${slug(v.title)}` : 'u';
    if (vid[key]) continue;
    tones.push(key); prices[key] = v.price; vid[key] = v.id; avail[key] = v.available;
    if (multi) TONES[key] = {name: v.title, color: v.color || '#d6d2ca'};
    fotos[key] = v.image ? [v.image, ...sp.images.filter(i => i !== v.image)] : sp.images;
  }
  const art = ARTS[[...sp.handle].reduce((s, c) => s + c.charCodeAt(0), 0) % ARTS.length];
  return {id: sp.handle, name: sp.title, col: sp.col || 'todo', url: sp.url, art, price: prices[tones[0]], prices, vid, avail,
    tones, fotos, badge: sp.badge || '', short: sp.short || '', desc: sp.desc || '', available: sp.available};
}

const REAL = (SRC.products || []).map(fromShopify);
export const DEMO_MODE = REAL.length === 0;
export const PRODUCTS = DEMO_MODE ? DEMO : REAL;
export const COLLECTIONS = DEMO_MODE ? DEMO_COLLECTIONS
  : (SRC.collections || []).filter(c => REAL.some(p => p.col === c.key)).map(c => ({...c, art: 'crate'}));
if (DEMO_MODE && !CONFIG.promo.id) CONFIG.promo.id = 'lampara-halo';
export const CART = SRC.cart || [];

export const TONE_NAMES = new Proxy({}, {get: (_, k) => TONES[k]?.name || ''});
export const hasTones = p => !(p.tones.length === 1 && p.tones[0] === 'u');
export const priceOf = (p, tone) => p.prices?.[tone] ?? p.price;
// Fotos del producto para un tono (lista vacía si todavía no tiene fotos reales).
export function photosOf(p, tone) {
  const f = p.fotos;
  if (Array.isArray(f)) return f;
  return f[tone] || Object.values(f)[0] || [];
}

export const byId = id => PRODUCTS.find(p => p.id === id);
export const collectionName = key => COLLECTIONS.find(c => c.key === key)?.name || '';
