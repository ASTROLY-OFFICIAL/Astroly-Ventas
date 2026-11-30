// Datos y textos legales de la tienda (Ley 1480 de 2011, Ley 2439 de 2024, Ley 1581 de 2012).
// Todo sale de CONFIG.legal en data.js: un dato vacío se muestra marcado "por confirmar" para no inventar nada.
// Borradores para adaptar con un abogado; no son asesoría legal. En Shopify van en Configuración > Políticas y Páginas.
import {CONFIG} from './data.js';

const L = CONFIG.legal;
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
export const SIC = 'https://www.sic.gov.co';
export const pend = label => `<mark class="pend" title="Dato por confirmar en CONFIG.legal (data.js)">${esc(label)} por confirmar</mark>`;
export const val = (key, label) => (L[key] ? esc(L[key]) : pend(label));
export const hasDelivery = () => L.entrega.min > 0 && L.entrega.max >= L.entrega.min;
export const delivery = () => (hasDelivery() ? `${L.entrega.min} a ${L.entrega.max} días hábiles` : pend('Plazo de entrega'));
export const warranty = () => (L.garantiaMeses % 12 ? `${L.garantiaMeses} meses` : `${L.garantiaMeses / 12} año${L.garantiaMeses > 12 ? 's' : ''}`);
export const seller = () => `${val('razonSocial', 'Razón social')} · NIT ${val('nit', 'NIT')}`;
// Pie: sin dirección (Santiago la quiere solo en politicas.html, en "Quiénes somos" y "Responsable").
export const sellerFull = () => `${seller()} · ${esc(L.ciudad)} · ${val('correo', 'Correo')} · ${val('telefono', 'Teléfono')}`;

// Número de radicado de una queja o reclamo: AST-AAAAMMDD-HHMM-XXXX (fecha y hora quedan en el número).
export function radicado(d = new Date()) {
  const p = n => String(n).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `AST-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}-${rand}`;
}

const link = (href, text) => `<a href="${href}">${text}</a>`;

// Secciones de politicas.html, en orden. id = ancla del enlace (#terminos, #envios…).
export const POLICIES = [
  {id: 'terminos', title: 'Términos y condiciones', html: () => `
    <p><strong>Quiénes somos.</strong> Esta tienda es operada por ${val('razonSocial', 'Razón social')}, identificado con NIT ${val('nit', 'NIT')}, con domicilio en ${val('direccion', 'Dirección')}, ${esc(L.ciudad)}, Colombia. Correo: ${val('correo', 'Correo')}. Teléfono y WhatsApp: ${val('telefono', 'Teléfono')}. Horario de atención: ${val('horario', 'Horario')}.</p>
    <p><strong>Aceptación.</strong> Al comprar en astroly aceptas estos términos y las políticas de envíos, retracto y devoluciones, garantías y datos personales de esta página, que puedes leer antes de pagar. Para comprar debes ser mayor de 18 años.</p>
    <p><strong>Productos.</strong> Describimos cada producto con sus medidas, materiales y fotos de la forma más fiel posible. Puede haber variaciones leves de color por la pantalla de cada dispositivo. Nuestros productos se fabrican y despachan desde proveedores internacionales.</p>
    <p><strong>Precios.</strong> Los precios están en pesos colombianos (COP) e incluyen los impuestos aplicables; si eliges ver en dólares (USD), el valor es de referencia y el cobro final se muestra antes de pagar. El costo de envío se muestra antes de pagar. Si por un error aparecen dos precios distintos para el mismo producto, se cobra el menor.</p>
    <p><strong>Disponibilidad.</strong> Si después de tu compra un producto deja de estar disponible, te avisamos de inmediato. Puedes elegir una nueva fecha de entrega o el reembolso total.</p>
    <p><strong>Proceso de compra.</strong> Antes de pagar ves un resumen con productos, precio total, envío y plazo de entrega. Después del pago recibes un correo de confirmación con el número de pedido, la fecha y la hora.</p>
    <p><strong>Medios de pago.</strong> Los pagos los procesa la pasarela de pago segura de la tienda; no guardamos los datos de tu tarjeta.</p>
    <p><strong>Tus derechos.</strong> Tienes derecho de retracto, reversión del pago y garantía legal según la Ley 1480 de 2011, como se explica abajo. Nada de estos términos limita esos derechos.</p>
    <p><strong>Quejas y reclamos.</strong> Escríbenos en ${link('quejas.html', 'Quejas y reclamos')}: cada solicitud recibe un número de radicado para hacerle seguimiento y respondemos en máximo 15 días hábiles. También puedes acudir a la Superintendencia de Industria y Comercio en ${link(SIC, 'www.sic.gov.co')}.</p>
    <p><strong>Propiedad intelectual.</strong> La marca astroly, su logo y los contenidos de este sitio no pueden usarse sin autorización.</p>
    <p><strong>Ley aplicable.</strong> Estos términos se rigen por la ley colombiana.</p>`},
  {id: 'envios', title: 'Envíos', html: () => `
    <ul>
      <li><strong>Cobertura:</strong> enviamos a todo Colombia.</li>
      <li><strong>Plazo:</strong> como nuestros productos vienen de proveedores internacionales, la entrega tarda entre ${delivery()} desde la confirmación del pago. Ves el plazo en cada producto antes de comprar.</li>
      <li><strong>Rastreo:</strong> te enviamos el número de guía por correo o WhatsApp en máximo ${L.guia} días hábiles después de tu compra.</li>
      <li><strong>Costo:</strong> se muestra antes de pagar.</li>
      <li><strong>Impuestos de importación:</strong> el precio incluye los impuestos de importación de tu pedido; no deberías pagar nada al recibirlo. Si una transportadora te cobra algún valor, escríbenos antes de pagarlo y lo resolvemos.</li>
      <li><strong>Retrasos:</strong> si tu pedido no llega en el plazo informado, puedes cancelarlo y te devolvemos todo lo pagado, sin descuentos.</li>
      <li><strong>Dirección:</strong> revisa bien tu dirección. Si un pedido se devuelve por un error en ella, te ayudamos a reenviarlo y el nuevo envío puede tener costo.</li>
      <li><strong>Paquete dañado:</strong> si llega abierto o roto, tómale fotos y escríbenos en los 5 días hábiles siguientes.</li>
    </ul>`},
  {id: 'retracto', title: 'Retracto, cambios y devoluciones', html: () => `
    <p><strong>Derecho de retracto.</strong> Puedes arrepentirte de tu compra sin dar explicaciones dentro de los <strong>5 días hábiles siguientes a recibirla</strong>.</p>
    <ol>
      <li>Escríbenos en ${link('quejas.html?tipo=retracto', 'el formulario')} o a ${val('correo', 'Correo')} con tu número de pedido y la palabra "retracto".</li>
      <li>Envía el producto en el mismo estado en que lo recibiste, sin uso y con sus accesorios y empaque, a ${L.direccionDevoluciones ? `${esc(L.direccionDevoluciones)}, ${esc(L.ciudad)}` : 'la dirección en Colombia que te indicamos por correo al recibir tu solicitud (nunca tendrás que enviarlo al exterior)'}. El costo de ese envío lo asumes tú.</li>
      <li>Te devolvemos todo lo que pagaste, incluido el envío original, en máximo <strong>15 días calendario</strong> desde que ejerces el retracto y nos entregas el producto, por el mismo medio de pago o el que acordemos.</li>
    </ol>
    <p><strong>No aplica</strong> a productos personalizados o hechos por encargo, ni a productos de uso personal o higiene que se hayan abierto, ni a los demás casos que excluye el artículo 47 de la Ley 1480 de 2011.</p>
    <p><strong>Reversión del pago.</strong> Si pagaste con tarjeta, PSE u otro medio electrónico, puedes pedir la reversión del pago si fuiste víctima de fraude, si la compra no la hiciste tú, si no recibiste el producto, o si lo que recibiste no corresponde a lo pedido o está defectuoso. Avísanos dentro de los 5 días hábiles siguientes a enterarte del problema e informa también a tu banco o entidad de pago. Si aplica, devuelve el producto en las mismas condiciones en que lo recibiste. Antes de acudir al banco, escríbenos: casi siempre lo resolvemos más rápido.</p>`},
  {id: 'garantias', title: 'Garantías', html: () => `
    <ul>
      <li>Todos nuestros productos tienen garantía legal de calidad e idoneidad por <strong>${warranty()}</strong> desde la entrega.</li>
      <li><strong>Cómo reclamar:</strong> en ${link('quejas.html?tipo=garantia', 'el formulario')} o a ${val('correo', 'Correo')}, con tu número de pedido, una descripción de la falla y fotos o video. Te damos un número de radicado.</li>
      <li><strong>Respuesta:</strong> en máximo 15 días hábiles.</li>
      <li><strong>Solución:</strong> reparamos o cambiamos el producto sin costo, incluido el transporte. Si hace falta revisarlo, te indicamos a dónde enviarlo en Colombia y pagamos ese envío. Si la falla se repite o no tiene arreglo, puedes elegir otro producto igual o la devolución de tu dinero.</li>
      <li><strong>No cubre:</strong> daños por mal uso, golpes, caídas, modificaciones o desgaste normal, ni el incumplimiento de las instrucciones de uso.</li>
    </ul>`},
  {id: 'privacidad', title: 'Tratamiento de datos personales', html: () => `
    <p><strong>Responsable.</strong> ${val('razonSocial', 'Razón social')}, NIT ${val('nit', 'NIT')}, ${val('direccion', 'Dirección')}, ${esc(L.ciudad)}. Correo para temas de datos: ${val('correo', 'Correo')}. Teléfono: ${val('telefono', 'Teléfono')}.</p>
    <p><strong>Datos que recogemos.</strong> Nombre, correo, celular, dirección de envío, historial de compras y datos de navegación mediante cookies. No pedimos documento de identidad, no recogemos datos sensibles ni guardamos datos de tarjetas.</p>
    <p><strong>Para qué los usamos.</strong></p>
    <ol>
      <li>Procesar, despachar y entregar tus pedidos.</li>
      <li>Atender preguntas, quejas, garantías y devoluciones.</li>
      <li>Emitir facturas y cumplir obligaciones legales y tributarias.</li>
      <li>Prevenir fraude.</li>
      <li>Solo si lo autorizas aparte: enviarte promociones y novedades por correo, SMS o WhatsApp, y medir y personalizar publicidad.</li>
    </ol>
    <p><strong>Con quién los compartimos.</strong> Con proveedores que nos ayudan a operar y que solo pueden usarlos para eso: la plataforma de la tienda (Shopify, con servidores fuera de Colombia), la pasarela de pagos, las transportadoras, el proveedor que fabrica y despacha tu pedido desde <strong>China</strong> (solo nombre, dirección y teléfono, para la entrega) y herramientas de analítica y publicidad. Al aceptar esta política autorizas el envío de esos datos fuera de Colombia para esos fines.</p>
    <p><strong>Tus derechos.</strong> Conocer, actualizar y corregir tus datos; pedir prueba de tu autorización; saber cómo los usamos; revocar la autorización o pedir que los borremos cuando no haya un deber legal de conservarlos; y presentar quejas ante la Superintendencia de Industria y Comercio.</p>
    <p><strong>Cómo ejercerlos.</strong> Escribe a ${val('correo', 'Correo')} o en ${link('quejas.html?tipo=datos', 'el formulario')} con tu nombre y tu solicitud. Respondemos consultas en máximo 10 días hábiles y reclamos en máximo 15 días hábiles. Puedes dejar de recibir publicidad en cualquier momento desde el enlace de cada mensaje o desde tu cuenta.</p>
    <p><strong>Mensajes de publicidad.</strong> Solo por los canales que autorices, de lunes a viernes de 7:00 a. m. a 7:00 p. m. y sábados de 8:00 a. m. a 3:00 p. m.; nunca domingos ni festivos (Ley 2300 de 2023).</p>
    <p><strong>Cookies.</strong> Usamos cookies y almacenamiento del navegador para que la tienda funcione, recordar tu carrito, medir visitas y mostrar publicidad. Puedes gestionarlas desde tu navegador.</p>
    <p><strong>Seguridad y conservación.</strong> Protegemos tus datos con medidas técnicas y administrativas razonables y los conservamos mientras sean necesarios para estos fines y por los plazos que exige la ley.</p>`}
];
export const vigencia = () => val('vigencia', 'Fecha de vigencia');
