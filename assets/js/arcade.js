// Animaciones arcade de 8 bits que acompañan a Astro fuera de su sprite principal:
//  · runner(): en el carrito, Astro corre sobre el subtotal y salta carritos de compras; al pagar se estrella.
//  · laptop(): en el buscador, Astro saca un computador y busca (teclea más rápido cuando el cliente escribe).
//  · brandSwap(): el nombre de la esquina se desarma píxel a píxel y aparece el subnombre (CONFIG.brand en data.js).
// Todo se dibuja en lienzos de baja resolución escalados sin suavizado, como escena.js.
import {paintStar, paintFace, PAL} from './mascota.js';
import {on} from './store.js';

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
const GLYPH = {star: ['010', '111', '010'], ask: ['111', '001', '011', '000', '010']};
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

// ── Computador del buscador ───────────────────────────────────────────────────────────────────────────────
export function laptop(host) {
  const W = 160, H = 74, FLOOR = 68;
  const {c, ctx, put, rect} = pixelCanvas(W, H, 'laptop-canvas', 'Astro busca en su computador');
  host.append(c);
  let opened = 0, typing = 0, lastKey = 0, state = 'search', stateUntil = 0, chars = 0, rows = 0, rowT = 0;
  function draw(now) {
    const t = now / 1000, dk = dark(c), pal = dk ? PAL.dark : PAL.light;
    const ink = getComputedStyle(c).color;
    ctx.clearRect(0, 0, W, H);
    for (let x = 6; x < W - 6; x += 2) put(x, FLOOR + 1, 'rgba(127,127,127,.6)');
    // Entrada: el computador aparece desde la mano de Astro y la tapa se abre en pasos.
    const k = reduce.matches ? 1 : clamp((now - opened) / 900, 0, 1);
    const pop = clamp(k / .45, 0, 1), lid = clamp((k - .45) / .55, 0, 1);
    if (now > stateUntil) state = 'search';
    const fast = now - lastKey < 600;
    // Astro, a la izquierda, mirando la pantalla y tecleando
    const tip = [0, 1, 2, 3, 4].map(() => [0, 0]);
    const ty = reduce.matches ? 0 : Math.round(Math.sin(t * (fast ? 30 : 12)));
    tip[1][0] += 4; tip[1][1] += 3 + ty; tip[4][0] += 6; tip[4][1] += 2 - ty;
    const cx = 34, cy = FLOOR - 13 - (Math.floor(t * 2) % 2 && !reduce.matches ? 1 : 0);
    paintStar(put, {cx, cy, R: 13, r: 7.3, tip, pal});
    paintFace(put, {cx: cx + 1, cy, pal, mood: state === 'none' ? 'confused' : state === 'found' ? 'happy' : 'read', lx: 2, ly: 1, small: true, blinking: Math.floor(t * 10) % 41 === 0});
    if (state === 'none') glyph(put, 'ask', cx + 9, cy - 22, ink);
    // Computador: base (teclado) y pantalla
    const bx = 62, bw = 74, s = pop;
    const baseW = Math.round(bw * s), x0 = bx + Math.round((bw - baseW) / 2);
    if (s > 0) {
      for (let x = x0; x < x0 + baseW; x++) { put(x, FLOOR, '#1a1b1e'); put(x, FLOOR - 1, '#5a5e66'); put(x, FLOOR - 2, '#8a8f98'); }
      if (s === 1) for (let x = x0 + 6; x < x0 + baseW - 6; x += 3) put(x, FLOOR - 2, (Math.floor(t * (fast ? 24 : 9)) + x) % 7 === 0 ? '#fff' : '#5a5e66');  // teclas que se presionan
    }
    if (lid > 0) {
      const sh = Math.round(46 * lid), top = FLOOR - 3 - sh, sx0 = bx + 4, sx1 = bx + bw - 5;
      rect(sx0, top, sx1, FLOOR - 3, '#1a1b1e');
      if (lid === 1) {
        const scr = dk ? '#dfe6ee' : '#eef2f6';
        rect(sx0 + 2, top + 2, sx1 - 2, FLOOR - 6, scr);
        // barra de búsqueda con lupa y texto que se escribe
        rect(sx0 + 5, top + 5, sx1 - 5, top + 11, '#ffffff'); for (let x = sx0 + 5; x <= sx1 - 5; x++) { put(x, top + 5, '#9aa0a8'); put(x, top + 11, '#9aa0a8'); }
        put(sx0 + 8, top + 7, '#3a3d44'); put(sx0 + 9, top + 7, '#3a3d44'); put(sx0 + 7, top + 8, '#3a3d44'); put(sx0 + 10, top + 8, '#3a3d44'); put(sx0 + 8, top + 9, '#3a3d44'); put(sx0 + 9, top + 9, '#3a3d44'); put(sx0 + 11, top + 10, '#3a3d44');
        chars = reduce.matches ? 8 : (chars + (fast ? .5 : .12)) % 26;
        const n = Math.floor(chars);
        for (let i = 0; i < n; i++) if (i % 5 !== 4) { put(sx0 + 14 + i * 2, top + 8, '#141519'); put(sx0 + 14 + i * 2, top + 9, '#141519'); }
        if (Math.floor(t * 3) % 2) { put(sx0 + 15 + n * 2, top + 7, '#141519'); put(sx0 + 15 + n * 2, top + 8, '#141519'); put(sx0 + 15 + n * 2, top + 9, '#141519'); }
        // resultados que aparecen uno a uno, con una franja que los recorre
        if (now - rowT > (fast ? 220 : 520)) { rowT = now; rows = (rows + 1) % 6; }
        const shown = state === 'none' ? 0 : reduce.matches ? 4 : Math.min(4, rows);
        for (let i = 0; i < shown; i++) {
          const ry = top + 15 + i * 6;
          rect(sx0 + 5, ry, sx0 + 9, ry + 3, i === 0 && state === 'found' ? '#ffc24a' : '#c8cbd1');
          rect(sx0 + 12, ry + 1, sx1 - 8 - (i * 7) % 20, ry + 1, '#5a5e66');
          rect(sx0 + 12, ry + 3, sx0 + 30, ry + 3, '#9aa0a8');
        }
        if (state === 'none') { glyph(put, 'ask', Math.round((sx0 + sx1) / 2) - 1, top + 20, '#5a5e66'); }
        else if (shown) { const sy = top + 14 + (Math.floor(t * 8) % (shown * 6)); for (let x = sx0 + 3; x <= sx1 - 3; x++) if (x % 2) put(x, sy, 'rgba(255,194,74,.55)'); }
      }
    }
  }
  const active = () => c.isConnected && document.body.classList.contains('search-open') && !document.hidden;
  const L = loop(draw, active);
  return {
    open() { opened = performance.now(); state = 'search'; rows = 0; chars = 0; if (reduce.matches) draw(opened); L.wake(); },
    key() { lastKey = performance.now(); },
    result(n) { state = n ? 'found' : 'none'; stateUntil = performance.now() + 1800; }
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
