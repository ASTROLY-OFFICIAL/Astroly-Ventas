// Animaciones arcade de 8 bits que acompañan a Astro fuera de su sprite principal:
//  · runner(): en el carrito, Astro corre sobre el subtotal y salta carritos de compras; al pagar se estrella.
//  · laptop(): en el buscador, Astro saca un portátil y escribe, sin mostrar la pantalla (más rápido si el cliente escribe).
//  · brandSwap(): el nombre de la esquina se desarma píxel a píxel y aparece el subnombre (CONFIG.brand en data.js).
// Todo se dibuja en lienzos de baja resolución escalados sin suavizado, como escena.js.
import {paintStar, paintFace, PAL} from 'astroly/mascota.js';
import {on} from 'astroly/store.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const rand = (a, b) => a + Math.random() * (b - a);
const dark = el => (document.documentElement.dataset.theme === 'dark') !== !!el.closest('.band');

function pixelCanvas(w, h, cls, label) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h; c.className = `px-canvas ${cls}`;
  if (label) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', label); } else c.setAttribute('aria-hidden', 'true');
  const ctx = c.getContext('2d');
  const put = (x, y, col) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h) return; ctx.fillStyle = col; ctx.fillRect(x, y, 1, 1); };
  const rect = (x0, y0, x1, y1, col) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, col); };
  return {c, ctx, put, rect};
}
// Bucle que solo corre mientras active() sea verdadero (se reanuda con wake()).
function loop(draw, active) {
  let raf = 0, last = 0;
  const tick = now => {
    raf = 0;
    if (!active()) return;
    if (now - last > 15) { last = now; draw(now); }
    raf = requestAnimationFrame(tick);
  };
  return {wake() { if (!raf) raf = requestAnimationFrame(tick); }};
}
const GLYPH = {star: ['010', '111', '010'], ask: ['111', '001', '011', '000', '010'], bang: ['1', '1', '1', '0', '1']};
const glyph = (put, g, x, y, col) => GLYPH[g].forEach((row, ry) => [...row].forEach((v, rx) => v === '1' && put(x + rx, y + ry, col)));

// ── Runner del carrito ─────────────────────────────────────────────────────────────────────────────────────
// Carrito de compras de 13×10 px: manija, canasta con rejilla y dos ruedas.
function cartSprite(put, x, y, ink, soft, tilt = 0) {
  const P = (dx, dy, c) => tilt ? put(x + dy * -1 + 9, y + dx - 3, c) : put(x + dx, y + dy, c);  // volcado: girado 90°
  P(0, 0, ink); P(1, 0, ink); P(2, 1, ink);
  for (let dy = 2; dy <= 7; dy++) { const l = 2 + Math.floor((dy - 2) * .4), r = 12 - Math.floor((dy - 2) * .3); P(l, dy, ink); P(r, dy, ink); for (let dx = l + 1; dx < r; dx++) if (dy === 2 || dy === 7) P(dx, dy, ink); else if ((dx + dy) % 3 === 0) P(dx, dy, soft); }
  P(4, 8, ink); P(10, 8, ink); P(3, 9, ink); P(4, 9, ink); P(5, 9, ink); P(9, 9, ink); P(10, 9, ink); P(11, 9, ink);
}
export function runner(host) {
  const W = 150, H = 34, FLOOR = 30, SX = 28, R = 8.5, r = 4.8, BASE = FLOOR - 9;
  const {c, ctx, put} = pixelCanvas(W, H, 'runner-canvas', 'Astro corre y salta carritos de compras');
  host.append(c);
  let carts = [], y = 0, vy = 0, crash = null, wantCrash = false, last = performance.now(), t0 = last, parts = [];
  const spawn = x => carts.push({x, passed: false});
  function reset() { carts = []; spawn(W + 10); spawn(W + 90 + rand(0, 40)); crash = null; wantCrash = false; y = 0; vy = 0; }
  reset();
  function draw(now) {
    const dt = Math.min(2, (now - last) / 16.7); last = now;
    const t = (now - t0) / 1000;
    const ink = getComputedStyle(c).color, soft = 'rgba(127,127,127,.55)';
    const pal = dark(c) ? PAL.dark : PAL.light;
    ctx.clearRect(0, 0, W, H);
    // suelo punteado que avanza
    const off = crash ? 0 : Math.floor(t * 40) % 4;
    for (let x = 0; x < W; x++) if ((x + off) % 4 < 2) put(x, FLOOR + 1, soft);
    const speed = crash ? 0 : 1.25 * dt;
    carts.forEach(k => { k.x -= speed; });
    carts = carts.filter(k => k.x > -16);
    const far = carts.reduce((m, k) => Math.max(m, k.x), 0);
    if (!crash && far < W - 70) spawn(Math.max(W + 4, far + rand(70, 130)));
    const next = carts.find(k => k.x + 12 > SX - 6);
    // saltar a tiempo (salvo cuando el cliente pagó: entonces se estrella con el siguiente carrito)
    if (!crash && !wantCrash && next && next.x - SX < 15 && next.x - SX > 0 && y === 0) vy = -3.1;
    if (!crash && wantCrash && next && next.x - SX < 8) {
      crash = {t: now, cart: next};
      for (let i = 0; i < 10; i++) parts.push({x: SX + 6, y: BASE, vx: rand(-1.2, 1.2), vy: rand(-1.8, -.4), life: rand(.4, .8), age: 0});
    }
    if (crash) {
      const k = (now - crash.t) / 1000;
      if (k > 2.2) reset();
    }
    vy += .22 * dt; y = Math.min(0, y + vy * dt); if (y === 0) vy = 0;
    carts.forEach(k => cartSprite(put, Math.round(k.x), FLOOR - 9, ink, soft, crash && k === crash.cart ? 1 : 0));
    // Astro
    const tip = [0, 1, 2, 3, 4].map(() => [0, 0]);
    let cx = SX, cy = BASE + y, mood = 'idle', lean = 0;
    if (crash) {
      const k = (now - crash.t) / 1000;
      cx = SX - Math.min(10, k * 30); cy = BASE + (k < .3 ? -Math.sin(k / .3 * Math.PI) * 6 : 0); mood = 'dizzy'; lean = k < .3 ? -k * 2 : -.6;
      tip[1][1] -= 2; tip[4][1] -= 2;
      for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; glyph(put, 'star', Math.round(cx - 1 + Math.cos(a) * 9), Math.round(cy - 13 + Math.sin(a) * 2), pal.fx === '#0a0a0a' ? ink : '#ffc24a'); }
    } else if (y < 0) { tip[1][0] -= 1; tip[1][1] -= 3; tip[4][0] += 1; tip[4][1] -= 3; tip[2][1] += 1; tip[3][1] += 1; mood = 'happy'; }
    else if (!reduce.matches) { const st = Math.floor(t * 10) % 2; tip[st ? 2 : 3][1] -= 2; tip[st ? 2 : 3][0] += 1; tip[1][1] += st ? 1 : -1; tip[4][1] += st ? -1 : 1; }
    paintStar(put, {cx, cy, R, r, tip, pal, lean});
    paintFace(put, {cx: cx + 1, cy, pal, mood, lx: 1, small: true});
    parts = parts.filter(p => (p.age += 1 / 60) < p.life);
    parts.forEach(p => { p.vy += .12; p.x += p.vx; p.y += p.vy; put(p.x, p.y, ink); });
  }
  const active = () => c.isConnected && c.getClientRects().length && !document.hidden && (host.closest('.drawer') ? document.body.classList.contains('drawer-open') : true);
  const L = loop(draw, active);
  if (reduce.matches) { draw(performance.now()); return {wake() { draw(performance.now()); }, crash() {}}; }
  return {
    wake() { last = performance.now(); L.wake(); },
    // Al pagar: deja de saltar y se estrella contra el siguiente carrito.
    crash() { if (crash) return; wantCrash = true; const n = carts.find(k => k.x > SX + 8); if (!n || n.x > SX + 60) carts.unshift({x: SX + 40}); L.wake(); }
  };
}

// ── Portátil del buscador ─────────────────────────────────────────────────────────────────────────────────
// Astro saca un portátil y escribe. Se ve la tapa por detrás (con el isotipo calado), nunca la pantalla: la luz de la
// pantalla le ilumina la cara, los brazos teclean sobre el borde y de vez en cuando se detiene a pensar.
const LOGO = ['00111100', '01111110', '10000001', '11000011', '11100111', '01111110', '00111100'];  // círculo con triángulo calado
export function laptop(host) {
  const W = 104, H = 62, FLOOR = 58, CX = 52;
  const {c, ctx, put, rect} = pixelCanvas(W, H, 'laptop-canvas', 'Astro escribe en su portátil');
  host.append(c);
  let opened = 0, lastKey = 0, state = 'type', stateUntil = 0, nextPause = 0, sparks = [];
  function draw(now) {
    const t = now / 1000, dk = dark(c), pal = dk ? PAL.dark : PAL.light;
    const ink = getComputedStyle(c).color;
    ctx.clearRect(0, 0, W, H);
    for (let x = 14; x < W - 14; x += 2) put(x, FLOOR + 1, 'rgba(127,127,127,.6)');
    // Entrada: el portátil sube y la tapa se abre en pasos.
    const k = reduce.matches ? 1 : clamp((now - opened) / 800, 0, 1);
    const rise = Math.round((1 - clamp(k / .4, 0, 1)) * 10), lidK = clamp((k - .4) / .6, 0, 1);
    const fast = now - lastKey < 700;
    // Pausas para pensar (mira hacia arriba y aparecen puntos suspensivos), salvo cuando el cliente escribe.
    if (state === 'type' && !fast && !reduce.matches && now > nextPause && k === 1) { state = 'think'; stateUntil = now + 1400; }
    if (state !== 'type' && now > stateUntil) { state = 'type'; nextPause = now + rand(3500, 6500); }
    const typing = state === 'type' && k === 1;
    // Astro detrás del portátil
    const tip = [0, 1, 2, 3, 4].map(() => [0, 0]);
    const tap = reduce.matches || !typing ? 0 : Math.floor(t * (fast ? 22 : 9)) % 2;
    tip[1][0] -= 2; tip[1][1] += 4; tip[4][0] += 2; tip[4][1] += 4;
    if (state === 'think') { tip[4][0] += 1; tip[4][1] -= 2; }
    const bob = reduce.matches ? 0 : Math.round(Math.sin(t * (typing ? 3 : 1.5)) * .6);
    const cy = FLOOR - 22 + bob;
    paintStar(put, {cx: CX, cy, R: 14, r: 7.8, tip, pal});
    const mood = state === 'none' ? 'confused' : state === 'found' ? 'happy' : 'idle';
    paintFace(put, {cx: CX, cy: cy - 2, pal, mood, lx: state === 'think' ? 1 : 0, ly: state === 'think' ? -2 : 2, small: true, blinking: Math.floor(t * 10) % 37 === 0});
    // Luz de la pantalla sobre la cara: un brillo frío que titila apenas con lo que se escribe.
    if (lidK === 1) {
      const glow = typing ? (Math.floor(t * 6) % 3 ? .14 : .24) : .1, top = FLOOR - 16;
      for (let y = top - 4; y < top; y++) for (let x = CX - 9; x <= CX + 9; x++) if ((x + y) % 2 === 0 && Math.abs(x - CX) < 4 + (y - top + 6) * 1.2) put(x, y, `rgba(190,215,255,${glow})`);
    }
    // Portátil: tapa vista por detrás con el isotipo calado, bisagra y base
    const lidH = Math.max(2, Math.round(13 * lidK)), lx0 = CX - 16, lx1 = CX + 16, ly1 = FLOOR - 3 + rise, ly0 = ly1 - lidH;
    rect(lx0, ly0, lx1, ly1, dk ? '#3a3d44' : '#2e3136');
    for (let x = lx0; x <= lx1; x++) { put(x, ly0, dk ? '#8a8f98' : '#5a5e66'); put(x, ly1, '#141519'); }
    for (let y = ly0; y <= ly1; y++) { put(lx0, y, '#141519'); put(lx1, y, '#141519'); }
    if (lidH > 9) LOGO.forEach((row, ry) => [...row].forEach((v, rx) => v === '1' && put(CX - 4 + rx, ly0 + Math.round(lidH / 2) - 3 + ry, dk ? '#c9ccd2' : '#8a8f98')));
    rect(lx0 - 4, ly1 + 1, lx1 + 4, ly1 + 2, dk ? '#8a8f98' : '#5a5e66');
    for (let x = lx0 - 4; x <= lx1 + 4; x++) put(x, ly1 + 3, '#141519');
    // Manos sobre el borde de la tapa, tecleando por turnos
    if (lidK === 1 && state !== 'think') [[-7, tap], [6, 1 - tap]].forEach(([dx, up]) => { const hy = ly0 - 1 - (typing ? up : 0); put(CX + dx, hy, pal.body); put(CX + dx + 1, hy, pal.body); if (pal.out) { put(CX + dx - 1, hy, pal.out); put(CX + dx + 2, hy, pal.out); put(CX + dx, hy - 1, pal.out); put(CX + dx + 1, hy - 1, pal.out); } });
    // Teclazos: chispitas que saltan sobre el borde de la tapa
    if (typing && !reduce.matches && Math.random() < (fast ? .5 : .12)) sparks.push({x: CX + rand(-12, 12), y: ly0 - 1, vy: -rand(.3, .7), life: rand(.25, .45), age: 0});
    sparks = sparks.filter(p => (p.age += 1 / 60) < p.life);
    sparks.forEach(p => { p.y += p.vy; put(p.x, p.y, ink); });
    // Pensando: puntos suspensivos; sin resultados: ?; con resultados: !
    const gx = CX + 15, gy = cy - 20;
    if (state === 'think') for (let i = 0; i < 3; i++) if (Math.floor(t * 4) % 4 > i) put(gx + i * 2, gy + 4, ink);
    if (state === 'none') glyph(put, 'ask', gx, gy, ink);
    if (state === 'found') glyph(put, 'bang', gx + 1, gy, ink);
  }
  const active = () => c.isConnected && document.body.classList.contains('search-open') && !document.hidden;
  const L = loop(draw, active);
  return {
    open() { opened = performance.now(); state = 'type'; nextPause = opened + 4000; if (reduce.matches) draw(opened); L.wake(); },
    key() { lastKey = performance.now(); if (state === 'think') state = 'type'; },
    result(n) { state = n ? 'found' : 'none'; stateUntil = performance.now() + 1600; }
  };
}

// ── Nombre de la marca con cambio arcade ──────────────────────────────────────────────────────────────────
// Dibuja cada versión (logo + nombre) en un lienzo aparte y pasa de una a otra bloque por bloque, en desorden.
export function brandSwap(link, {versions, every = 7000, block = 2}) {
  if (!versions || versions.length < 2) return;
  const fontPx = 20, H = 30, scale = Math.min(2, devicePixelRatio || 1);
  const c = document.createElement('canvas'); c.className = 'brand-canvas'; c.setAttribute('aria-hidden', 'true');
  const ctx = c.getContext('2d');
  link.append(c); link.classList.add('has-swap');
  const label = link.querySelector('span'); if (label) label.classList.add('sr');
  const img = link.querySelector('img'); if (img) img.hidden = true;
  const live = document.createElement('span'); live.className = 'sr'; live.setAttribute('aria-live', 'polite'); link.append(live);
  let frames = [], i = 0, k = 1, order = [], from = null, to = null, t0 = 0, width = 0;
  const logos = versions.map(v => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = v.logo; }));
  async function render() {
    await document.fonts?.ready;
    try { await document.fonts?.load(`600 ${fontPx}px Urbanist`, versions.map(v => v.name).join('')); } catch {}
    const ims = await Promise.all(logos);
    const ink = getComputedStyle(link).color, dk = document.documentElement.dataset.theme === 'dark';
    const font = `600 ${fontPx}px Urbanist, system-ui, sans-serif`;
    ctx.font = font;
    width = Math.ceil(Math.max(...versions.map(v => 32 + ctx.measureText(v.name).width)) + 2);
    c.width = width * scale; c.height = H * scale; c.style.width = `${width}px`; c.style.height = `${H}px`;
    frames = versions.map((v, n) => {
      const o = document.createElement('canvas'); o.width = c.width; o.height = c.height;
      const g = o.getContext('2d'); g.scale(scale, scale);
      if (ims[n]) { if (dk && v.invertOnDark) g.filter = 'invert(1)'; g.drawImage(ims[n], 0, 5, 22, 20); g.filter = 'none'; }
      g.fillStyle = ink; g.font = font; g.textBaseline = 'middle';
      if (g.letterSpacing !== undefined) g.letterSpacing = '-1px';
      g.fillText(v.name, 30, H / 2 + 1);
      return o;
    });
    paint();
  }
  const B = block * scale;
  function paint() {
    if (!frames.length) return;
    ctx.clearRect(0, 0, c.width, c.height);
    if (k >= 1 || !from) { ctx.drawImage(frames[i], 0, 0); return; }
    const n = Math.floor(order.length * k);
    // primero se borra la versión anterior bloque a bloque y luego aparece la nueva en el mismo desorden
    const half = order.length / 2;
    for (let j = 0; j < order.length; j++) {
      const [x, y] = order[j];
      const src = n < half ? (j < n * 2 ? null : from) : (j < (n - half) * 2 ? to : null);
      if (src) ctx.drawImage(src, x, y, B, B, x, y, B, B);
    }
  }
  function swap() {
    if (document.hidden || !frames.length) return;
    from = frames[i]; i = (i + 1) % versions.length; to = frames[i];
    live.textContent = versions[i].name;
    if (reduce.matches) { k = 1; paint(); return; }
    order = [];
    for (let y = 0; y < c.height; y += B) for (let x = 0; x < c.width; x += B) order.push([x, y]);
    for (let j = order.length - 1; j > 0; j--) { const r = Math.floor(Math.random() * (j + 1)); [order[j], order[r]] = [order[r], order[j]]; }
    t0 = performance.now(); k = 0;
    const run = now => { k = Math.min(1, (now - t0) / 900); paint(); if (k < 1) requestAnimationFrame(run); };
    requestAnimationFrame(run);
  }
  render();
  on('theme', render);
  setInterval(swap, every);
  return {render};
}
