// Estado de la tienda en el navegador: carrito, moneda, favoritos y un bus de eventos que escucha la mascota.
// El carrito es el de Shopify (Ajax API: /cart/add.js, /cart/change.js y /cart.js). La página responde al instante
// y luego se ajusta con lo que confirme Shopify. Los productos de ejemplo (sin productos reales) viven solo en el
// navegador y no se pueden pagar.
import {CONFIG, CART, byId, priceOf, R} from 'astroly/data.js';

const KEY = {demo: 'astroly-demo-cart', cur: 'astroly-currency', fav: 'astroly-favs'};
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const bus = new EventTarget();
export const on = (type, fn) => bus.addEventListener(type, e => fn(e.detail));
export const emit = (type, detail = {}) => bus.dispatchEvent(new CustomEvent(type, {detail}));

// Moneda: por ahora solo COP (la del checkout de Shopify). El selector se oculta mientras haya una sola moneda.
let currency = CONFIG.defaultCurrency;
export const getCurrency = () => currency;
export function setCurrency(c) {
  if (c === currency || !CONFIG.currencies.includes(c)) return;
  currency = c;
  document.querySelectorAll('[data-price]').forEach(el => { el.textContent = money(+el.dataset.price); });
  document.querySelectorAll('[data-currency-btn]').forEach(b => b.setAttribute('aria-pressed', b.dataset.currencyBtn === c));
  emit('currency', {currency: c});
}
const fmtCOP = new Intl.NumberFormat('es-CO', {maximumFractionDigits: 0});
export const money = cop => `$ ${fmtCOP.format(cop)}`;
// Un precio que se actualiza solo al cambiar de moneda.
export const priceTag = (cop, cls = '') => `<span class="price ${cls}" data-price="${cop}">${money(cop)}</span>`;

// Carrito: líneas {id, tone, qty}. "shop" viene de Shopify; "demo", del navegador.
const toLines = items => items.map(i => {
  const p = byId(i.handle); if (!p) return null;
  const tone = R.variantTone(p, i.variant_id) || p.tones[0];
  return {id: p.id, tone, qty: i.quantity, vid: i.variant_id};
}).filter(Boolean);
let shop = toLines(CART);
let demo = read(KEY.demo, []).filter(l => byId(l.id)?.demo);
const all = () => [...shop, ...demo];
const saveDemo = () => write(KEY.demo, demo);
export const lines = () => all().map(l => ({...l, product: byId(l.id)}));
export const count = () => all().reduce((s, l) => s + l.qty, 0);
export const subtotal = () => all().reduce((s, l) => s + l.qty * priceOf(byId(l.id), l.tone), 0);
export const hasDemo = () => demo.length > 0;

async function api(path, body) {
  const r = await fetch(path, {method: body ? 'POST' : 'GET', headers: {'Content-Type': 'application/json', Accept: 'application/json'}, body: body && JSON.stringify(body)});
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.description || data.message || 'No se pudo actualizar el carrito.');
  return data;
}
// Pide el carrito real a Shopify y deja la página igual a lo que hay.
async function refresh() {
  try { const c = await api('/cart.js'); shop = toLines(c.items || []); } catch {}
  emit('cart', {type: 'sync'});
}
let queue = Promise.resolve();
const later = job => { queue = queue.then(job).catch(err => { emit('cart', {type: 'error', message: err.message}); return refresh(); }); return queue; };

export function add(id, tone, qty = 1, origin = null) {
  const p = byId(id); if (!p) return;
  tone = tone || p.tones[0];
  const list = p.demo ? demo : shop;
  const line = list.find(l => l.id === id && l.tone === tone);
  if (line) line.qty += qty; else list.push({id, tone, qty, vid: p.vid?.[tone]});
  if (p.demo) saveDemo();
  emit('cart', {type: 'add', id, tone, qty, origin, product: p});
  if (!p.demo) later(async () => { await api('/cart/add.js', {items: [{id: p.vid[tone], quantity: qty}]}); await refresh(); });
}
export function setQty(id, tone, qty) {
  const p = byId(id), list = p?.demo ? demo : shop;
  const line = list.find(l => l.id === id && l.tone === tone); if (!line) return;
  const before = line.qty;
  if (qty <= 0) return remove(id, tone);
  line.qty = Math.min(qty, 99);
  if (p.demo) saveDemo(); else later(async () => { await api('/cart/change.js', {id: String(line.vid), quantity: line.qty}); await refresh(); });
  emit('cart', {type: qty > before ? 'more' : 'less', id, tone});
}
export function remove(id, tone) {
  const p = byId(id);
  const line = (p?.demo ? demo : shop).find(l => l.id === id && l.tone === tone);
  if (p?.demo) { demo = demo.filter(l => l !== line); saveDemo(); }
  else if (line) { shop = shop.filter(l => l !== line); later(async () => { await api('/cart/change.js', {id: String(line.vid), quantity: 0}); await refresh(); }); }
  emit('cart', {type: 'remove', id, tone});
}
export function clear() { demo = []; saveDemo(); emit('cart', {type: 'clear'}); }

// Favoritos (en el navegador del cliente).
let favs = new Set(read(KEY.fav, []));
export const isFav = id => favs.has(id);
export function toggleFav(id) {
  favs.has(id) ? favs.delete(id) : favs.add(id);
  write(KEY.fav, [...favs]); emit('fav', {id, on: favs.has(id)});
  return favs.has(id);
}

// Otra pestaña cambió el carrito: se sincroniza.
addEventListener('storage', e => { if (e.key === KEY.demo) { demo = read(KEY.demo, []).filter(l => byId(l.id)?.demo); emit('cart', {type: 'sync'}); } });
addEventListener('pageshow', e => { if (e.persisted) refresh(); });
