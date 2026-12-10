// Inicio: portada compacta con la escena de Astro, Promociones (solo si hay ofertas reales) y el catálogo completo.
import {shell, $, $$, ICON, card, bindCards, reduce, store, COLLECTIONS, CONFIG, norm, flyToCart, pic, esc, typeOf, collectionName} from 'astroly/ui.js';
import {PRODUCTS, R, defaultTone, isAvailable, priceOf, compareOf} from 'astroly/data.js';
import {recordSearch, watchSearch, forYou, forget, score} from 'astroly/interes.js';

const mascot = shell();

$$('.catalog .search-icon').forEach(i => { i.innerHTML = ICON.search; });

// ── Portada: Astro busca entre cajas y de la tercera sale el producto destacado (CONFIG.promo.id en data.js) con su
// foto real; entonces se despliega la tarjeta con botón a su ficha. Con el menú lateral oculto, Astro lo señala antes.
const P = CONFIG.promo, pp = PRODUCTS.find(p => p.id === P.id), promo = $('[data-promo]'), item = $('[data-scene-item]'), sayEl = $('[data-scene-say]');
if (promo && pp) {
  const tone = defaultTone(pp);
  const href = R.product(pp, tone);
  const canBuy = isAvailable(pp, tone);
  const promoAdd = $('[data-promo-add]');
  $('[data-promo-label]').textContent = P.label;
  $('[data-promo-name]').textContent = pp.name;
  $('[data-promo-price]').innerHTML = store.priceTag(pp.price);
  $$('[data-promo-link]').forEach(a => { a.href = href; });
  $('[data-promo-pic]').innerHTML = pic(pp, tone);
  item.href = href; item.innerHTML = pic(pp, tone);
  const offer = $('[data-promo-offer]'); offer.textContent = P.offer; offer.hidden = !P.offer;
  promoAdd.disabled = !canBuy;
  promoAdd.textContent = canBuy ? 'Agregar' : 'Agotado';
  promoAdd.addEventListener('click', () => {
    if (store.add(pp.id, tone, 1)) flyToCart($('[data-promo-pic]'), pic(pp, tone)).catch(() => {});
  });
}
const wide = matchMedia('(min-width: 900px)').matches;
const menuShown = document.documentElement.classList.contains('menu-docked');
if (promo) import('astroly/escena.js').then(({mountScene}) => mountScene($('.hero-scene'), {
  drawItem: !pp, intro: wide && !menuShown ? 2.8 : 0,
  onIntro: on => { sayEl.classList.toggle('is-on', on); document.body.classList.toggle('hint-menu', on); },
  onLift: () => { if (pp) item.classList.add('is-up'); },
  onFound: () => { if (pp) { promo.classList.remove('is-open'); void promo.offsetWidth; promo.classList.add('is-open'); } },
  onReset: () => { promo.classList.remove('is-open'); item.classList.remove('is-up'); }
})).catch(() => { promo.classList.add('is-open'); item.classList.add('is-up'); });
if (promo && !pp) { promo.remove(); item.remove(); }

// ── Promociones: productos con un precio de comparación (precio antes) mayor que su precio en Shopify.
// Si ninguno lo tiene, la fila y su enlace de la portada no se muestran.
const track = $('.row-track');
if (track) {
  const promos = PRODUCTS.filter(p => p.tones.some(t => compareOf(p, t) > priceOf(p, t)));
  if (!promos.length) {
    $('#novedades')?.remove();
    $$('a[href="#novedades"]').forEach(a => a.remove());
  } else {
    track.innerHTML = promos.map(card).join('');
    bindCards(track);
    const [prev, next] = $$('[data-row]');
    prev.innerHTML = ICON.left; next.innerHTML = ICON.right;
    $$('[data-row]').forEach(b => b.addEventListener('click', () => track.scrollBy({left: +b.dataset.row * track.clientWidth * .8, behavior: reduce.matches ? 'auto' : 'smooth'})));
  }
}

// ── Catálogo: por defecto todos los productos en orden aleatorio, distinto en cada visita. Si el cliente ya buscó
// algo antes (o abrió productos), arriba va "Para ti": su primera búsqueda y productos relacionados (interes.js).
// El menú "Filtros" deja reducir la lista (categoría y precio) y elegir otro orden (por categoría, precio o nombre).
// Lo que se elige en el menú de categorías (?cat, ?tipo o un clic en el mega menú) sube al principio sin ocultar lo
// demás. El buscador (?q) filtra.
const grid = $('.grid'), results = $('.results'), empty = $('.catalog-empty'), bar = $('[data-filters]');
const params = new URLSearchParams(location.search);
const clean = c => (c && c !== 'todo' ? c : '');
const STATE = {focus: clean(params.get('cat') || document.body.dataset.cat), tipo: params.get('tipo') || '', q: params.get('q') || document.body.dataset.q || '', forYou: true};
const F = {col: '', price: '', sort: ''};
watchSearch();
if (STATE.q) recordSearch(STATE.q);
// Orden aleatorio fijo durante la visita (al filtrar no se vuelve a barajar); cambia al recargar o volver a entrar.
const RANK = new Map(PRODUCTS.map(p => [p.id, Math.random()]));
const rank = p => RANK.get(p.id) ?? 1;
const byName = (a, b) => a.name.localeCompare(b.name, 'es');
const SORTS = {
  random: (a, b) => rank(a) - rank(b),
  name: byName,
  'price-asc': (a, b) => a.price - b.price || byName(a, b),
  'price-desc': (a, b) => b.price - a.price || byName(a, b)
};
const isSorted = () => F.sort && F.sort !== 'random';
if (bar) {
  $('[data-f="col"]', bar).insertAdjacentHTML('beforeend', COLLECTIONS.filter(c => !c.soon).sort(byName)
    .map(c => `<option value="${esc(c.key)}">${esc(c.name)}</option>`).join(''));
  bar.addEventListener('change', e => { const s = e.target.closest('[data-f]'); if (!s) return; F[s.dataset.f] = s.value; render(); });
  $('[data-f-clear]', bar).addEventListener('click', () => { clearFilters(); render(); });
  // Botón "Filtros": abre y cierra el panel (clic afuera o Escape lo cierra).
  const toggle = $('[data-f-toggle]', bar), panel = $('[data-f-panel]', bar);
  const setOpen = open => { panel.hidden = !open; toggle.setAttribute('aria-expanded', open); bar.classList.toggle('is-open', open); };
  toggle.addEventListener('click', () => setOpen(panel.hidden));
  document.addEventListener('click', e => { if (!panel.hidden && !e.target.closest('[data-filters]')) setOpen(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { setOpen(false); toggle.focus(); } });
}
function clearFilters() {
  Object.assign(F, {col: '', price: '', sort: ''});
  if (bar) $$('[data-f]', bar).forEach(s => { s.value = ''; });
}
document.addEventListener('astroly:filter', e => {
  Object.assign(STATE, {focus: clean(e.detail.cat), tipo: e.detail.tipo || '', q: ''});
  render(); $('#catalogo').scrollIntoView({behavior: reduce.matches ? 'auto' : 'smooth'}); mascot.react('filter');
});
function showAll() { Object.assign(STATE, {focus: '', tipo: '', q: ''}); history.replaceState(null, '', location.pathname + '#catalogo'); render(); }
$('[data-reset]')?.addEventListener('click', () => { clearFilters(); showAll(); });
const inPrice = p => {
  if (!F.price) return true;
  const [a, b] = F.price.split('-').map(Number);
  return p.price >= a && (!b || p.price < b);
};
const head = (name, n, key, extra = '') => `<h3 class="cat-title"${key ? ` id="cat-${esc(key)}"` : ''}>${esc(name)} <span class="mono">${n}</span>${extra}</h3>`;
const matchesQ = p => !STATE.q || norm(p.name + ' ' + p.short + ' ' + collectionName(p.col)).includes(norm(STATE.q)) || score(p, STATE.q) >= 1;
function render() {
  const list = PRODUCTS.filter(p => (!F.col || p.col === F.col) && inPrice(p) && matchesQ(p));
  const sorter = SORTS[F.sort] || SORTS.random;
  // En una búsqueda sin orden elegido, primero lo que más se parece; luego al azar.
  const order = arr => (STATE.q && !isSorted() ? [...arr].sort((a, b) => score(b, STATE.q) - score(a, STATE.q) || sorter(a, b)) : [...arr].sort(sorter));
  const focusName = STATE.tipo || (STATE.focus ? collectionName(STATE.focus) : '');
  const isFocus = p => (STATE.tipo ? typeOf(p) === STATE.tipo : p.col === STATE.focus);
  const first = focusName ? order(list.filter(isFocus)) : [];
  // "Para ti" solo en el catálogo completo sin filtros ni orden elegido.
  const mine = !first.length && !STATE.q && !F.col && !F.price && !isSorted() && STATE.forYou ? forYou(rank, 12, list) : null;
  const top = first.length ? first : mine?.items || [];
  const rest = top.length ? list.filter(p => !top.includes(p)) : list;
  const notes = [];
  if (STATE.q) notes.push(`Resultados para “${esc(STATE.q)}”`);
  if (first.length) notes.push(`Primero: <strong>${esc(focusName)}</strong>`);
  let i = 0, html = '';
  if (notes.length && list.length) html += `<p class="cat-note">${notes.join(' · ')} · <button type="button" class="text-link" data-all>Ver todo el catálogo</button></p>`;
  if (first.length) html += head(focusName, first.length, STATE.tipo ? '' : STATE.focus) + first.map(p => card(p, i++)).join('');
  if (mine) {
    const why = mine.query ? `Porque buscaste “${esc(mine.query)}”` : 'Según lo que has visto';
    html += head('Para ti', mine.items.length, 'para-ti', `<span class="for-you-why">${why}</span><button type="button" class="text-link for-you-off" data-forget>No mostrar</button>`)
      + mine.items.map(p => card(p, i++)).join('');
  }
  if (F.sort === 'cat') {
    const cols = [...new Set(rest.map(p => p.col))].map(key => ({key, name: collectionName(key) || 'Otros'})).sort(byName);
    html += cols.map(c => {
      const ps = rest.filter(p => p.col === c.key).sort(byName);
      return head(c.name, ps.length, c.key) + ps.map(p => card(p, i++)).join('');
    }).join('');
  } else if (rest.length) {
    html += (top.length ? head(mine ? 'Todo el catálogo' : 'Resto del catálogo', rest.length) : '') + order(rest).map(p => card(p, i++)).join('');
  }
  grid.innerHTML = html;
  results.textContent = `${list.length} ${list.length === 1 ? 'producto' : 'productos'}`;
  empty.hidden = list.length > 0;
  if (bar) {
    const active = [F.col, F.price, isSorted() ? F.sort : ''].filter(Boolean).length;
    $('[data-f-clear]', bar).hidden = !active;
    const n = $('[data-f-count]', bar); n.textContent = active; n.hidden = !active;
    $$('[data-f]', bar).forEach(s => s.closest('.fsel').classList.toggle('is-on', Boolean(s.value)));
  }
  if (!list.length && STATE.q) mascot.react('noresults');
  grid.classList.remove('is-fresh'); void grid.offsetWidth; grid.classList.add('is-fresh');
}
grid.addEventListener('click', e => {
  if (e.target.closest('[data-all]')) showAll();
  if (e.target.closest('[data-forget]')) { forget(); STATE.forYou = false; render(); }
});
bindCards(grid);
render();
if (promo && (params.has('cat') || params.has('q') || params.has('tipo') || location.hash === '#catalogo')) requestAnimationFrame(() => $('#catalogo').scrollIntoView());
