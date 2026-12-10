// Políticas de la tienda: términos, envíos, retracto, garantías y datos personales (textos en legal.js).
import {shell, $} from './ui.js';
import {POLICIES, seller, vigencia, SIC} from './legal.js';

shell();
$('.legal-toc').innerHTML = POLICIES.map(p => `<a class="chip" href="#${p.id}">${p.title}</a>`).join('') + '<a class="chip" href="quejas.html">Quejas y reclamos</a>';
$('.legal-doc').innerHTML = POLICIES.map(p => `<section class="legal-sec glass" id="${p.id}" aria-labelledby="${p.id}-t"><h2 id="${p.id}-t">${p.title}</h2>${p.html()}</section>`).join('')
  + `<p class="hint legal-foot">Vendedor: ${seller()}. Vigentes desde ${vigencia()}. Autoridad de protección al consumidor: <a href="${SIC}">Superintendencia de Industria y Comercio</a>.</p>`;
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
