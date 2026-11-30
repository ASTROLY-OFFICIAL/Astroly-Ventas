// Quejas y reclamos (Ley 2439 de 2024): canal visible con número de radicado, fecha, hora y seguimiento.
// En la vista previa se guarda en este navegador. En Shopify se conecta a un formulario o app de soporte que
// envíe el radicado por correo y lo deje en la bandeja de atención (el número lo da el sistema, no el navegador).
import {shell, $, esc, toast} from './ui.js';
import {radicado, SIC} from './legal.js';

const mascot = shell();
const KEY = 'astroly-pqr';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const save = list => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} };
const form = $('.pqr-form'), status = $('[data-status]', form), ok = $('[data-pqr-ok]');
$('[data-sic]').href = SIC;
const tipo = new URLSearchParams(location.search).get('tipo');
if (tipo && [...form.tipo.options].some(o => o.value === tipo)) form.tipo.value = tipo;
const fmt = iso => new Date(iso).toLocaleString('es-CO', {dateStyle: 'long', timeStyle: 'short'});

function list() {
  const items = read();
  $('[data-pqr-list]').innerHTML = items.length ? '<span class="label">Tus solicitudes</span>' + items.map(i => `<span class="hint"><strong class="mono">${esc(i.rad)}</strong> · ${esc(i.tipo)} · ${esc(i.estado)}</span>`).join('') : '';
}
list();

form.addEventListener('input', e => e.target.closest('.field')?.classList.remove('is-bad'));
form.addEventListener('submit', e => {
  e.preventDefault();
  let bad = null;
  form.querySelectorAll('[required]').forEach(f => {
    const okF = f.type === 'checkbox' ? f.checked : f.value.trim() && (f.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.value.trim()));
    (f.closest('.field') || f.closest('.check'))?.classList.toggle('is-bad', !okF);
    if (!okF && !bad) bad = f;
  });
  if (bad) { bad.focus(); const m = bad.type === 'checkbox' ? 'Necesitamos tu autorización para responderte.' : 'Falta llenar un dato.'; status.textContent = m; mascot.react('invalid', {text: m}); return; }
  const now = new Date(), rad = radicado(now);
  const data = {rad, fecha: now.toISOString(), tipo: form.tipo.selectedOptions[0].textContent, pedido: form.pedido.value.trim(), estado: 'Recibida'};
  save([data, ...read()].slice(0, 20));
  $('[data-pqr-text]').innerHTML = `Tu número de radicado es <strong class="mono">${esc(rad)}</strong>, del ${esc(fmt(data.fecha))}; guárdalo para hacer seguimiento. Te responderemos en máximo 15 días hábiles al correo que nos diste.`;
  ok.hidden = false; ok.classList.remove('is-in'); void ok.offsetWidth; ok.classList.add('is-in', 'is-created');
  ok.scrollIntoView({block: 'center'}); ok.focus({preventScroll: true});
  form.reset(); status.textContent = ''; list(); toast(`Radicado ${rad}`);
  mascot.react('saved', {text: '¡Recibido! Ya tienes tu radicado.'});
});

$('.pqr-track').addEventListener('submit', e => {
  e.preventDefault();
  const q = e.target.rad.value.trim().toUpperCase(), hit = read().find(i => i.rad === q);
  $('[data-track]').innerHTML = !q ? 'Escribe el número que te dimos.' : hit
    ? `<strong class="mono">${esc(hit.rad)}</strong>: ${esc(hit.tipo)}, radicada el ${esc(fmt(hit.fecha))} · Estado: ${esc(hit.estado)}.`
    : 'No encontramos ese radicado en este navegador. Escríbenos y lo buscamos.';
});
