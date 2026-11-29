// Cuenta: el cliente diligencia sus datos. En Shopify esto lo cubren las cuentas de cliente
// y la libreta de direcciones; aquí se guarda en el navegador para la vista previa.
import {shell, $, $$, store, pic, esc, toast, reduce} from './ui.js';
import {PRODUCTS} from './data.js';

const mascot = shell();
const form = $('.account-form'), status = $('[data-status]'), greet = $('[data-greeting]'), submit = $('[data-submit]');
const ok = $('[data-account-ok]'), logout = $('[data-logout]');
const DEPTOS = ['Amazonas', 'Antioquia', 'Arauca', 'Atlántico', 'Bogotá D.C.', 'Bolívar', 'Boyacá', 'Caldas', 'Caquetá', 'Casanare', 'Cauca', 'Cesar', 'Chocó', 'Córdoba', 'Cundinamarca', 'Guainía', 'Guaviare', 'Huila', 'La Guajira', 'Magdalena', 'Meta', 'Nariño', 'Norte de Santander', 'Putumayo', 'Quindío', 'Risaralda', 'San Andrés y Providencia', 'Santander', 'Sucre', 'Tolima', 'Valle del Cauca', 'Vaupés', 'Vichada'];
form.departamento.innerHTML = '<option value="">Elige uno</option>' + DEPTOS.map(d => `<option>${d}</option>`).join('');

// Cargar lo guardado (sin documento de identidad: ya no se pide; se borra si quedó de una versión anterior)
const saved = store.getAccount();
if ('documento' in saved || 'tipoDoc' in saved) { delete saved.documento; delete saved.tipoDoc; store.saveAccount(saved); }
Object.entries(saved).forEach(([k, v]) => { const f = form.elements[k]; if (!f) return; if (f.type === 'checkbox') f.checked = !!v; else f.value = v; });
let hasAccount = !!saved.nombre;
function mode() {
  submit.textContent = hasAccount ? 'Guardar cambios' : 'Crear mi cuenta';
  logout.hidden = !hasAccount;
  if (hasAccount) greet.textContent = `Hola, ${form.nombre.value.trim() || saved.nombre}. Revisa que tus datos estén al día.`;
}
mode();

// La mascota "escribe" mientras llenas el formulario y te saluda por tu nombre.
let typingT = 0, greeted = !!saved.nombre;
form.addEventListener('input', e => {
  clearTimeout(typingT); typingT = setTimeout(() => mascot.react('typing'), 80);
  (e.target.closest('.field') || e.target.closest('.check'))?.classList.remove('is-bad');
});
form.nombre.addEventListener('change', () => {
  const n = form.nombre.value.trim().split(' ')[0];
  if (n && !greeted) { greeted = true; mascot.react('hello', {name: n}); }
});

const RULES = {
  correo: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Ese correo no parece válido.',
  celular: v => /^\+?[\d\s-]{10,15}$/.test(v) || 'El celular debe tener 10 dígitos.'
};
form.addEventListener('submit', e => {
  e.preventDefault();
  let first = null, msg = '';
  $$('[required]', form).forEach(f => {
    if (f.type === 'checkbox') {   // Autorización de datos (Ley 1581): obligatoria, nunca marcada de antemano.
      f.closest('.check').classList.toggle('is-bad', !f.checked);
      if (!f.checked && !first) { first = f; msg = 'Necesitamos tu autorización para guardar tus datos.'; }
      return;
    }
    const v = f.value.trim(), rule = RULES[f.name], ok = v && (!rule || rule(v) === true);
    f.closest('.field').classList.toggle('is-bad', !ok);
    if (!ok && !first) { first = f; msg = !v ? 'Falta llenar un dato.' : rule(v); }
  });
  if (first) { first.focus(); status.textContent = msg; mascot.react('invalid', {text: msg}); return; }
  if (submit.classList.contains('is-busy')) return;
  const data = Object.fromEntries([...form.elements].filter(f => f.name).map(f => [f.name, f.type === 'checkbox' ? f.checked : f.value.trim()]));
  // Prueba de la autorización (fecha en que se aceptó). En Shopify la guarda el registro del cliente.
  data.autorizaFecha = (hasAccount && saved.autorizaFecha) || new Date().toISOString();
  data.novedadesFecha = data.novedades ? (saved.novedades && saved.novedadesFecha) || new Date().toISOString() : '';
  const created = !hasAccount;
  // Respuesta inmediata: el botón muestra que está guardando (en Shopify, mientras responde el servidor).
  submit.classList.add('is-busy'); submit.textContent = created ? 'Creando tu cuenta…' : 'Guardando…'; status.textContent = '';
  setTimeout(() => {
    store.saveAccount(data); hasAccount = true; submit.classList.remove('is-busy'); mode();
    showOk(created, data);
    mascot.react('saved', {text: created ? `¡Te damos la bienvenida, ${data.nombre.split(' ')[0]}!` : '¡Datos actualizados!'});
  }, reduce.matches ? 0 : 650);
});

// Confirmación visible: tarjeta arriba del formulario con el siguiente paso (seguir comprando o pagar).
function showOk(created, data) {
  const n = data.nombre.split(' ')[0], items = store.count();
  $('[data-ok-title]', ok).textContent = created ? `¡Tu cuenta quedó creada, ${n}!` : 'Tus datos quedaron actualizados';
  $('[data-ok-text]', ok).textContent = created
    ? `Guardamos tu dirección en ${data.ciudad}. Tus próximas compras van más rápido y aquí verás tus pedidos.`
    : `Usaremos esta información en tu próximo pedido${data.ciudad ? ` con entrega en ${data.ciudad}` : ''}.`;
  const cartBtn = $('[data-ok-cart]', ok); cartBtn.hidden = !items; cartBtn.textContent = `Ir a pagar (${items})`;
  ok.classList.toggle('is-created', created);
  ok.hidden = false; ok.classList.remove('is-in'); void ok.offsetWidth; ok.classList.add('is-in');
  ok.scrollIntoView({behavior: reduce.matches ? 'auto' : 'smooth', block: 'center'}); ok.focus({preventScroll: true});
  if (!created) toast('Datos actualizados ✓');
}
form.addEventListener('input', () => { if (hasAccount) status.textContent = 'Tienes cambios sin guardar.'; });

// Cerrar sesión (en la vista previa: borra los datos guardados en este navegador).
logout.addEventListener('click', () => {
  store.saveAccount({}); hasAccount = false; form.reset(); ok.hidden = true; status.textContent = '';
  greet.textContent = 'Cerraste sesión. Puedes volver a crear tu cuenta cuando quieras.'; mode(); toast('Sesión cerrada');
});

// Favoritos
function favs() {
  const list = PRODUCTS.filter(p => store.isFav(p.id));
  $('.fav-list').innerHTML = list.length ? list.map(p => `<a class="sp-hit" href="producto.html?id=${p.id}"><span class="sp-art">${pic(p)}</span><span>${esc(p.name)}</span>${store.priceTag(p.price)}</a>`).join('')
    : '<p class="hint">Toca el corazón de un producto para guardarlo aquí.</p>';
}
favs(); store.on('fav', favs);
