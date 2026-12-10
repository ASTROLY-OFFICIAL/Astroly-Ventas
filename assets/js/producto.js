// Ficha de producto: vistas, tono, cantidad y un botón de añadir con respuesta visible.
import {shell, $, $$, esc, ICON, card, bindCards, reduce, store, artSVG, pic, TONES, TONE_NAMES, collectionName, flyToCart, hasTones, photosOf} from './ui.js';
import {PRODUCTS, byId} from './data.js';
import {delivery, hasDelivery, warranty} from './legal.js';

const mascot = shell();
const params = new URLSearchParams(location.search);
const p = byId(params.get('id')) || PRODUCTS[0];
let tone = p.tones.includes(params.get('tono')) ? params.get('tono') : p.tones[0];
let qty = 1, view = 0;

document.title = `${p.name} · astroly`;
$('[data-crumb]').textContent = p.name;
const crumbCol = $('[data-crumb-col]'); crumbCol.textContent = collectionName(p.col); crumbCol.href = `index.html?cat=${p.col}#catalogo`;
$('[data-col]').textContent = collectionName(p.col);
$('.pdp-info h1').textContent = p.name;
$('.pdp-price').innerHTML = store.priceTag(p.price);
$('.pdp-short').textContent = p.short;
$('[data-desc]').textContent = `${p.short} Este texto es de ejemplo: aquí va la descripción completa del producto.`;
$('.giant-tag').textContent = `${collectionName(p.col)} · ${p.name}`;
// Información obligatoria antes de comprar (Ley 1480, art. 50): plazo de entrega, impuestos, retracto y garantía.
$('[data-perk-delivery]').innerHTML = hasDelivery() ? `Llega en ${delivery()}` : 'Envíos en Colombia';
$('[data-perk-warranty]').textContent = `Garantía de ${warranty()}`;
$('[data-ship]').innerHTML = `<p><strong>Envío internacional:</strong> llega en ${delivery()} desde la confirmación del pago, con número de rastreo. El precio incluye los impuestos, también los de importación.</p>
  <p><strong>Retracto:</strong> tienes 5 días hábiles desde que lo recibes para devolverlo sin dar explicaciones; te reembolsamos en máximo 15 días calendario.</p>
  <p><strong>Garantía:</strong> ${warranty()} por defectos de calidad. <a href="politicas.html#envios">Ver envíos, retracto y garantías</a></p>`;

// Vistas: con fotos reales, una miniatura por foto; sin fotos, la ilustración de frente, en detalle y de noche.
const VIEWS = ['Frente', 'Detalle', 'De noche'];
const stage = $('.pdp-stage'), artBox = $('.pdp-art'), thumbs = $('.pdp-thumbs');
const photos = () => photosOf(p, tone);
function drawArt(swap = true) {
  const ph = photos();
  stage.classList.toggle('has-photo', ph.length > 0);
  if (view >= (ph.length || VIEWS.length)) view = 0;
  artBox.innerHTML = ph.length ? pic(p, tone, view) : artSVG(p.art, tone);
  if (swap) { artBox.classList.remove('is-swap'); void artBox.offsetWidth; artBox.classList.add('is-swap'); }
  thumbs.innerHTML = ph.length
    ? (ph.length > 1 ? ph.map((_, i) => `<button type="button" aria-pressed="${i === view}" aria-label="Foto ${i + 1}">${pic(p, tone, i)}</button>`).join('') : '')
    : VIEWS.map((v, i) => `<button type="button" aria-pressed="${i === view}" aria-label="${v}" class="v-${i}">${artSVG(p.art, tone)}</button>`).join('');
}
function setView(i) {
  view = i; stage.dataset.view = photos().length ? 'foto' : i;
  if (photos().length) artBox.innerHTML = pic(p, tone, i);
  $$('button', thumbs).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
}
thumbs.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const i = $$('button', thumbs).indexOf(b); if (i === view) return;
  setView(i); if (photos().length) mascot.react('more'); else if (i === 1) mascot.react('zoom'); else if (i === 2) mascot.react('night'); else mascot.react('more');
});

// Girar la pieza con el cursor (o el dedo, en horizontal).
if (!reduce.matches) {
  stage.addEventListener('pointermove', e => {
    const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    if (photos().length) return;
    artBox.style.transform = `${view === 1 ? 'scale(1.55) ' : ''}rotateY(${(x * 22).toFixed(1)}deg) rotateX(${(-y * 14).toFixed(1)}deg)`;
  });
  stage.addEventListener('pointerleave', () => { artBox.style.transform = ''; });
}

// Tonos
const tones = $('.opt-tones');
tones.innerHTML = p.tones.map(t => `<button type="button" data-tone="${t}" aria-pressed="${t === tone}"><i style="background:${TONES[t]?.color}"></i>${TONE_NAMES[t]}</button>`).join('');
$('.opt').hidden = !hasTones(p);
$('[data-tone-name]').textContent = TONE_NAMES[tone];
tones.addEventListener('click', e => {
  const b = e.target.closest('[data-tone]'); if (!b || b.dataset.tone === tone) return;
  tone = b.dataset.tone; $$('[data-tone]', tones).forEach(x => x.setAttribute('aria-pressed', x === b));
  $('[data-tone-name]').textContent = TONE_NAMES[tone];
  history.replaceState(null, '', `?id=${p.id}&tono=${tone}`);
  drawArt(); setView(view); syncSticky(); mascot.react('tone');
});

// Cantidad
$('.buy-row .stepper').addEventListener('click', e => {
  const b = e.target.closest('[data-q]'); if (!b) return;
  const before = qty; qty = Math.min(99, Math.max(1, qty + +b.dataset.q)); $('[data-qty]').textContent = qty;
  syncSticky();
  if (qty > before) mascot.react('more'); else if (qty < before) mascot.react('less');
});

// Añadir: el botón se llena, la pieza vuela al carrito y la mascota la atrapa.
const add = $('.add-btn');
function addToCart(btn, from) {
  if (btn.classList.contains('is-busy')) return;
  btn.classList.add('is-busy');
  flyToCart(from, pic(p, tone)).then(() => {
    store.add(p.id, tone, qty);
    btn.classList.remove('is-busy'); btn.classList.add('is-done');
    setTimeout(() => btn.classList.remove('is-done'), 1800);
  });
}
add.addEventListener('click', () => addToCart(add, artBox));

// Barra fija de compra: aparece al bajar más allá del botón de añadir (abajo en PC; sobre la barra inferior en celular).
const sticky = document.createElement('div');
sticky.className = 'sticky-buy'; sticky.setAttribute('aria-label', 'Compra rápida'); sticky.inert = true;
sticky.innerHTML = `<span class="sb-pic"></span><span class="sb-info"><strong>${esc(p.name)}</strong><small data-sb-meta></small></span>
  ${store.priceTag(p.price, 'sb-price')}<button type="button" class="button sb-add"><span class="add-label">Añadir al carrito</span><span class="add-done">Agregado ✓</span></button>`;
document.body.append(sticky);
function syncSticky() {
  $('.sb-pic', sticky).innerHTML = pic(p, tone);
  $('[data-sb-meta]', sticky).textContent = [hasTones(p) ? TONE_NAMES[tone] : '', qty > 1 ? `${qty} unidades` : ''].filter(Boolean).join(' · ') || collectionName(p.col);
}
$('.sb-add', sticky).addEventListener('click', () => addToCart($('.sb-add', sticky), $('.sb-pic', sticky)));
new IntersectionObserver(([e]) => {
  const show = !e.isIntersecting && e.boundingClientRect.top < 0;
  document.body.classList.toggle('has-sticky', show); sticky.inert = !show;
}).observe($('.buy-row'));

// Favorito
const fav = $('.pdp-fav'); fav.innerHTML = ICON.heart;
const syncFav = () => { const v = store.isFav(p.id); fav.classList.toggle('is-on', v); fav.setAttribute('aria-pressed', v); };
fav.addEventListener('click', () => { store.toggleFav(p.id); syncFav(); });
syncFav();

// Relacionados: misma colección primero.
const related = PRODUCTS.filter(x => x.id !== p.id).sort((a, b) => (b.col === p.col) - (a.col === p.col)).slice(0, 4);
const grid = $('.related .grid'); grid.innerHTML = related.map((x, i) => card(x, i)).join(''); bindCards(grid);

drawArt(false); setView(0); syncSticky();
setTimeout(() => { const r = stage.getBoundingClientRect(); mascot.lookAt(r.left + r.width / 2, r.top + r.height / 2); mascot.react('hover', {dir: -1}); }, 900);
