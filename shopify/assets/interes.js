// Personalización sin cuentas: lo que el cliente busca y los productos que abre se guardan solo en su navegador
// (localStorage, clave "astroly-interes"); no se envían a ningún servidor. En la siguiente visita, el catálogo abre con
// "Para ti": lo que buscó primero, lo que vio y productos relacionados (mismo tipo y misma categoría).
import {PRODUCTS, byId} from 'astroly/data.js';
import {typeOf, collectionName, norm} from 'astroly/ui.js';

const KEY = 'astroly-interes';
const MAX_SEARCHES = 5, MAX_SEEN = 10;
const read = () => { try { return {searches: [], seen: [], ...JSON.parse(localStorage.getItem(KEY))}; } catch { return {searches: [], seen: []}; } };
const write = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} };

// Búsqueda: la primera se conserva siempre (es la que manda en "Para ti"); las demás, las 5 más recientes.
export function recordSearch(q) {
  q = String(q || '').trim().slice(0, 60);
  if (q.length < 3 || !words(q).length) return;
  const s = read();
  if (!s.first) s.first = q;
  s.searches = [q, ...s.searches.filter(x => norm(x) !== norm(q))].slice(0, MAX_SEARCHES);
  write(s);
}
export function recordView(id) {
  if (!id) return;
  const s = read();
  s.seen = [id, ...s.seen.filter(x => x !== id)].slice(0, MAX_SEEN);
  write(s);
}
export const forget = () => { try { localStorage.removeItem(KEY); } catch {} };
export const hasInterest = () => { const s = read(); return Boolean(s.first || s.seen.length); };

// En el panel del buscador, abrir un resultado también cuenta como búsqueda.
export function watchSearch() {
  document.addEventListener('click', e => {
    if (!e.target.closest('.search-panel .sp-hit, .search-panel .text-link')) return;
    recordSearch(document.querySelector('.search-panel input')?.value);
  }, true);
}

// Palabras útiles de una búsqueda: sin tildes, sin palabras cortas ni de enlace, y sin plural ("baños" → "bano").
const STOP = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'para', 'con', 'sin', 'por', 'una', 'uno', 'un', 'y', 'en', 'mi', 'tu']);
const stem = w => (w.length > 5 && w.endsWith('es') ? w.slice(0, -2) : w.length > 4 && w.endsWith('s') ? w.slice(0, -1) : w);
export const words = q => norm(q).split(/[^a-z0-9ñ]+/).filter(w => w.length > 2 && !STOP.has(w)).map(stem);
const textOf = p => norm(`${p.name} ${p.short || ''} ${collectionName(p.col) || ''} ${typeOf(p)}`);
// Qué tanto se parece un producto a una búsqueda: proporción de palabras que aparecen (el nombre pesa más).
export function score(p, q) {
  const ws = words(q); if (!ws.length) return 0;
  const name = norm(p.name), text = textOf(p);
  return ws.reduce((s, w) => s + (name.includes(w) ? 1 : text.includes(w) ? .6 : 0), 0) / ws.length;
}
function matches(list, q) {
  const scored = list.map(p => [p, score(p, q)]).filter(([, s]) => s > 0);
  const best = Math.max(0, ...scored.map(([, s]) => s));
  // Si hay productos que cumplen toda la búsqueda, solo esos; si no, los que más se acercan.
  return scored.filter(([, s]) => s >= Math.min(1, best)).sort((a, b) => b[1] - a[1]).map(([p]) => p);
}

// Lista "Para ti" (máximo `max`), con `rank` para mezclar al azar los relacionados en cada visita.
export function forYou(rank, max = 12, list = PRODUCTS) {
  const s = read();
  if (!s.first && !s.seen.length) return null;
  const pool = list;
  const random = (a, b) => rank(a) - rank(b);
  const firstHits = s.first ? matches(pool, s.first) : [];
  const otherHits = s.searches.filter(q => norm(q) !== norm(s.first || '')).flatMap(q => matches(pool, q).slice(0, 3));
  const seen = s.seen.map(byId).filter(p => p && pool.includes(p));
  if (!firstHits.length && !otherHits.length && !seen.length) return null;
  // Relacionados de un grupo: mismo tipo de producto primero, luego misma categoría; al azar dentro de cada uno.
  const near = seeds => {
    const tipos = new Set(seeds.map(typeOf).filter(t => t !== 'Otros')), cols = new Set(seeds.map(p => p.col));
    return [...pool.filter(p => tipos.has(typeOf(p))).sort(random), ...pool.filter(p => cols.has(p.col)).sort(random)];
  };
  // Orden: lo que buscó primero y sus relacionados; luego lo que abrió, sus otras búsquedas y lo relacionado con eso.
  const out = [...new Set([...firstHits.slice(0, 6), ...near(firstHits), ...seen.slice(0, 3), ...otherHits, ...near([...seen, ...otherHits])])].slice(0, max);
  return {items: out, query: s.first && firstHits.length ? s.first : ''};
}
