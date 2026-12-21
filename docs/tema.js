/* Buschedule: tema claro u oscuro y animación de inicio (1.5.0).
   Se carga en la cabecera, antes de dibujar nada, para que la pantalla nazca ya con el tema elegido y sin parpadeo.
   Es la única excepción a «el almacenamiento va por leerLocal y escribirLocal» (esas viven en app.js, que se carga después):
   aquí solo se lee, dentro de try/catch, y se valida contra la lista de valores permitidos. Escribir el tema lo hace app.js. */
const CLAVE_TEMA = 'buschedule.tema';          // 'auto' (por defecto), 'claro' o 'oscuro'
const CLAVE_INICIO_VISTO = 'buschedule.inicio'; // en sessionStorage: la animación de inicio ya salió en esta sesión
const COLOR_BARRA = { claro: '#112231', oscuro: '#060f17' }; // debe coincidir con --brand de styles.css (es la cabecera)

function temaGuardado() {
  try {
    const v = localStorage.getItem(CLAVE_TEMA);
    return v === 'claro' || v === 'oscuro' ? v : 'auto';
  } catch (e) { return 'auto'; }
}

/* Pone el tema en <html data-tema="..."> (en «auto» no hay atributo y manda el del móvil) y el color de la barra del navegador. */
function aplicarTema(tema) {
  const raiz = document.documentElement;
  if (tema === 'claro' || tema === 'oscuro') raiz.setAttribute('data-tema', tema); else raiz.removeAttribute('data-tema');
  const oscuroDelSistema = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const oscuro = tema === 'oscuro' || (tema !== 'claro' && oscuroDelSistema);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', oscuro ? COLOR_BARRA.oscuro : COLOR_BARRA.claro);
}

aplicarTema(temaGuardado());
if (window.matchMedia) { // en «auto», si el móvil cambia de claro a oscuro con la app abierta, se sigue
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const alCambiar = () => { if (temaGuardado() === 'auto') aplicarTema('auto'); };
  if (mq.addEventListener) mq.addEventListener('change', alCambiar);
}

/* La animación de inicio arranca (clase «listo») cuando la pantalla ya se ha pintado con el color del tema.
   El icono es un dibujo vectorial dentro de la página: no depende de ninguna descarga. */
document.addEventListener('DOMContentLoaded', () => {
  const inicio = document.getElementById('inicio');
  if (!inicio) return;
  requestAnimationFrame(() => requestAnimationFrame(() => inicio.classList.add('listo')));
});

/* Solo al abrir la app de cero (una vez por sesión). Si ya salió, se oculta antes del primer dibujo. */
try {
  if (sessionStorage.getItem(CLAVE_INICIO_VISTO)) document.documentElement.classList.add('sin-inicio');
  else sessionStorage.setItem(CLAVE_INICIO_VISTO, '1');
} catch (e) { document.documentElement.classList.add('sin-inicio'); }
