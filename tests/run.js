/* Harness de verificación — Calculadora CBD
   Uso: node run.js <ruta-al-html>                                  */
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

/* Sin argumento se prueba el fichero publicado del directorio padre: en el
   repositorio la aplicación tiene nombre fijo (`calculadora_cbd.html`) y la
   versión vive solo en `APP_VERSION`. Se sigue aceptando el nombre con versión
   del directorio de trabajo. */
function versionMasReciente() {
  const dir = path.join(__dirname, '..');
  const fijo = path.join(dir, 'calculadora_cbd.html');
  if (fs.existsSync(fijo)) return fijo;
  const ficheros = fs.readdirSync(dir)
    .filter(f => /^calculadora_CBD_v\d{6}-\d{4}\.html$/.test(f))
    .sort();
  if (!ficheros.length) throw new Error('no hay ninguna versión en ' + dir);
  return path.join(dir, ficheros[ficheros.length - 1]);
}

const target = process.argv[2] || versionMasReciente();
if (!target) { console.error('falta la ruta al HTML'); process.exit(2); }
const html = fs.readFileSync(target, 'utf8');
console.log('Verificando: ' + path.basename(target));

const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('jsdom: ' + e.message));

const dom = new JSDOM(html, {
  runScripts: 'dangerously', url: 'https://localhost/',
  virtualConsole: vc, pretendToBeVisual: true,
});
const { window } = dom, doc = window.document;

let pass = 0, fail = 0;
const ok = (n, c, extra) => c
  ? (pass++, console.log('  ✅ ' + n))
  : (fail++, console.log('  ❌ ' + n + (extra !== undefined ? ' → ' + JSON.stringify(extra).slice(0, 300) : '')));
const q = id => doc.getElementById(id);
const flatText = n => (n ? n.textContent.replace(/\s+/g, ' ').trim() : '');
const txt = id => (q(id) ? q(id).textContent : '');
const flat = id => txt(id).replace(/\s+/g, ' ').trim();
function set(id, v) {
  const n = q(id); if (!n) return;
  n.value = v;
  n.dispatchEvent(new window.Event('input', { bubbles: true }));
  n.dispatchEvent(new window.Event('change', { bubbles: true }));
}
const submit = () => q('cbdForm').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));

/* Espejo independiente de las tablas del código */
const COND = {
  ansiedad: [0.3, 2, 0.5], dolor_espalda: [0.5, 3, 0.8], temblores: [0.5, 2.5, 0.8],
  insomnio: [0.3, 2, 0.5], estres: [0.1, 1, 0.3], dolor_cronico: [1, 5, 1.5],
  nauseas: [1, 3, 1.2], inflamacion: [0.5, 2.5, 0.8], epilepsia: [5, 20, 8],
};
const VIA = { sublingual: 1.0, vapeo: 0.25, comida: 1.3, infusion: 1.3 };
const DURMAX = { sublingual: 6, vapeo: 3, comida: 8, infusion: 8 };
const GRAV = { leve: 0.7, moderada: 1.0, severa: 1.3 };
const OBJ = { manana_noche: 2, mantenimiento: 3, enfoque: 2, descanso: 1 };

function esperado(peso, cond, grav, via, objetivo) {
  const [mn, mx, prom] = COND[cond];
  let kg = prom * GRAV[grav];
  if (kg < mn) kg = mn; if (kg > mx) kg = mx;
  const total0 = Math.round(peso * kg * VIA[via] * 10) / 10;
  const tomas = OBJ[objetivo];
  const per = Math.round(total0 / tomas * 10) / 10;
  const total = Math.round(per * tomas * 10) / 10;
  return { per, total, tomas };
}
const r2 = n => Math.round(n * 10) / 10;

window.addEventListener('load', () => setTimeout(() => {
  console.log('\n[1] Carga y arranque');
  ok('sin errores de script', errors.length === 0, errors);
  ok('#debug ya no se muestra en la interfaz', !q('debug').classList.contains('is-visible'));
  ok('el formulario arranca', !!q('calcBtn'));
  ok('window.cbdCalcular expuesto', typeof window.cbdCalcular === 'function');
  ok('el historial arranca oculto y sin ocupar sitio',
     window.getComputedStyle(q('historial')).display === 'none',
     window.getComputedStyle(q('historial')).display);

  console.log('\n[2] F01 · aviso legal persistente');
  const banner = q('legalBanner');
  ok('banner antes del formulario',
     !!(banner.compareDocumentPosition(q('cbdForm')) & window.Node.DOCUMENT_POSITION_FOLLOWING));
  ok('role=note', banner.getAttribute('role') === 'note');
  ok('texto estático', /Herramienta informativa/.test(txt('legalBannerText')));
  ok('botón "Leer por qué"', !!q('legalMore'));

  console.log('\n[3] F08 · la cifra principal es el total diario');
  ok('existe el selector de objetivo', !!q('objetivo'));
  const etiquetas3 = Array.from(q('objetivo').options).map(o => o.textContent);
  ok('cuatro objetivos, con las tomas en la etiqueta',
     etiquetas3.length === 4 &&
     etiquetas3.indexOf('Mantenimiento diario (3 tomas)') !== -1 &&
     etiquetas3.indexOf('Descanso nocturno (1 toma)') !== -1, etiquetas3);
  ok('el de por defecto es mantenimiento',
     q('objetivo').options[0].defaultSelected === true &&
     q('objetivo').options[0].value === 'mantenimiento', q('objetivo').options[0].value);

  /* El resto del bloque mide el formato de la cabecera con un reparto de dos. */
  set('objetivo', 'manana_noche');
  submit();
  // ansiedad 70 kg sublingual mantenimiento → total 35, 2 tomas, 17.5
  ok('la cifra grande es el total diario', txt('doseTotal') === '35.0', txt('doseTotal'));
  ok('la unidad dice "al día"', /al día/.test(txt('doseUnit')), txt('doseUnit'));
  ok('el subtotal reparte ese total en tomas',
     /en 2 tomas de 17\.5 mg/.test(flat('doseSub')), flat('doseSub'));
  ok('dos tarjetas de toma', doc.querySelectorAll('#doseSchedule .dose-item').length === 2);
  ok('mañana y noche', /Mañana/.test(txt('doseSchedule')) && /Noche/.test(txt('doseSchedule')));
  ok('la nota compara separación real con duración', /separadas unas 12 h/.test(flat('doseSchedule')) && /2–6 h/.test(flat('doseSchedule')), flat('doseSchedule'));
  ok('gotas por toma 3.5', /3\.5 gotas/.test(flat('conversionDetails')), flat('conversionDetails'));
  ok('gotas al día 7.0', /7\.0 gotas/.test(flat('conversionDetails')));
  ok('coherencia dosis × tomas = total', (() => {
    const total = parseFloat(txt('doseTotal'));
    const m = flat('doseSub').match(/en 2 tomas de ([\d.]+) mg/);
    return m && Math.abs(parseFloat(m[1]) * 2 - total) < 0.05;
  })(), flat('doseSub'));
  ok('snapshot accesible para F04', !!window.cbdUltimo && window.cbdUltimo.ok === true);

  console.log('\n[4] F08 · objetivos');
  set('objetivo', 'descanso'); submit();
  ok('descanso: una sola toma', doc.querySelectorAll('#doseSchedule .dose-item').length === 1);
  ok('descanso: 35.0 en una toma', txt('doseTotal') === '35.0', txt('doseTotal'));
  ok('descanso: la unidad sigue siendo diaria', /al día/.test(txt('doseUnit')), txt('doseUnit'));
  ok('descanso: el subtotal dice una sola toma',
     /en una sola toma/.test(flat('doseSub')), flat('doseSub'));
  ok('descanso: menciona acostarse', /acostarte/.test(flat('doseSchedule')), flat('doseSchedule'));

  set('objetivo', 'enfoque'); submit();
  ok('enfoque: dos tomas', doc.querySelectorAll('#doseSchedule .dose-item').length === 2);
  ok('enfoque: mañana y mediodía', /Mañana/.test(txt('doseSchedule')) && /Mediodía/.test(txt('doseSchedule')));

  console.log('\n[5] F08 · cada objetivo trae su reparto');
  set('objetivo', 'manana_noche'); set('via', 'vapeo'); set('concentracion', '10%'); submit();
  ok('mañana y noche son dos tomas, también con vía corta',
     doc.querySelectorAll('#doseSchedule .dose-item').length === 2);
  ok('y avisa de que el efecto no cubre el hueco',
     /hueco/.test(flat('doseSchedule')), flat('doseSchedule'));
  ok('vapeo: total 8.8 y 4.4 por toma',
     txt('doseTotal') === '8.8' && /de 4\.4 mg/.test(flat('doseSub')),
     [txt('doseTotal'), flat('doseSub')]);

  set('objetivo', 'mantenimiento'); submit();
  ok('mantenimiento reparte en tres',
     doc.querySelectorAll('#doseSchedule .dose-item').length === 3);
  ok('vapeo + tres tomas: total 8.7 y 2.9 por toma',
     txt('doseTotal') === '8.7' && /de 2\.9 mg/.test(flat('doseSub')),
     [txt('doseTotal'), flat('doseSub')]);

  set('objetivo', 'descanso'); submit();
  ok('descanso: una sola toma',
     doc.querySelectorAll('#doseSchedule .dose-item').length === 1);

  console.log('\n[6] Factores de vía (modelo A)');
  set('objetivo', 'manana_noche'); set('peso', '70'); set('condicion', 'ansiedad'); set('gravedad', 'moderada');
  set('via', 'comida'); set('concentracion', '20'); submit();
  ok('comida: total diario 45.6', txt('doseTotal') === '45.6', txt('doseTotal'));
  ok('comida: reparto de 22.8 por toma', /de 22\.8 mg/.test(flat('doseSub')), flat('doseSub'));
  set('via', 'vapeo'); set('concentracion', '10%'); submit();
  ok('vapeo: total diario 8.8', txt('doseTotal') === '8.8', txt('doseTotal'));

  console.log('\n[7] Matriz 1296 combinaciones (peso × condición × gravedad × vía × objetivo)');
  let mism = [], nan = 0, incoherente = 0;
  for (const peso of [20, 70, 250])
    for (const cond of Object.keys(COND))
      for (const grav of Object.keys(GRAV))
        for (const via of Object.keys(VIA))
          for (const obj of Object.keys(OBJ)) {
            set('peso', String(peso)); set('condicion', cond); set('gravedad', grav);
            set('via', via); set('objetivo', obj);
            set('concentracion', via === 'comida' || via === 'infusion' ? '20' : '10%');
            submit();
            const e = esperado(peso, cond, grav, via, obj);
            const got = parseFloat(txt('doseTotal'));
            if (!isFinite(got) || Math.abs(got - e.total) > 0.051) mism.push([peso, cond, grav, via, obj, got, e.total]);
            const cards = doc.querySelectorAll('#doseSchedule .dose-item').length;
            if (cards !== e.tomas) incoherente++;
            const all = txt('doseTotal') + txt('doseSchedule') + txt('conversionDetails') + txt('viaGuide') + txt('alerts');
            if (/NaN|undefined|null/.test(all)) nan++;
          }
  ok('dosis diaria correcta en 1296 casos', mism.length === 0, mism.slice(0, 3));
  ok('número de tarjetas = número de tomas en 1296 casos', incoherente === 0, incoherente);
  ok('sin NaN/undefined en 1296 casos', nan === 0, nan);

  console.log('\n[8] F02 · ficha de la vía');
  set('peso', '70'); set('condicion', 'ansiedad'); set('via', 'sublingual'); set('objetivo', 'mantenimiento');
  set('concentracion', '10%'); submit();
  ok('tres celdas de tiempo', doc.querySelectorAll('#viaGuide .vg-item').length === 3);
  ok('inicio 15–30 min', /15–30 min/.test(flat('viaGuide')));
  ok('menciona primer paso hepático', /primer paso/.test(flat('viaGuide')));
  ok('orden: detalles → guía → avisos',
     !!(q('conversionDetails').compareDocumentPosition(q('viaGuide')) & window.Node.DOCUMENT_POSITION_FOLLOWING)
     && !!(q('viaGuide').compareDocumentPosition(q('alerts')) & window.Node.DOCUMENT_POSITION_FOLLOWING));

  console.log('\n[9] Cambio de vía sin arrastrar valores');
  set('via', 'sublingual'); set('concentracion', '10%'); set('via', 'comida');
  ok('10% se vacía al pasar a comida', q('concentracion').value === '');
  set('concentracion', '20'); set('via', 'sublingual');
  ok('20 porciones se vacía al volver', q('concentracion').value === '');
  set('concentracion', '15%'); set('via', 'vapeo');
  ok('un % válido se conserva', q('concentracion').value === '15%');

  console.log('\n[10] Avisos y edad');
  set('via', 'sublingual'); set('concentracion', '10%');
  set('peso', '150'); set('condicion', 'dolor_cronico'); set('gravedad', 'severa'); submit();
  ok('aviso de interacción', /umbral de referencia/.test(txt('alerts')));
  set('peso', '70'); set('condicion', 'ansiedad'); set('gravedad', 'moderada');
  set('edad', '15'); submit();
  ok('banner en estado menor', banner.classList.contains('is-minor'));
  ok('alerta de menor', /Menor de edad/.test(txt('alerts')));
  set('edad', '30'); submit();
  ok('banner vuelve a normal', !banner.classList.contains('is-minor'));

  console.log('\n[11] Hint del objetivo');
  set('objetivo', 'mantenimiento'); set('condicion', 'insomnio'); submit();
  ok('insomnio sugiere descanso', /Descanso nocturno/.test(txt('objHint')), txt('objHint'));
  set('objetivo', 'descanso');
  ok('sin contradicción, muestra la nota', /acostarte/.test(txt('objHint')), txt('objHint'));
  ok('la pista del objetivo no habla de cantidades',
     !/dos tomas|una sola toma|tres tomas/.test(txt('objHint')), txt('objHint'));
  set('via', 'vapeo');
  ok('descanso + vapeo avisa', /no cubrirá la noche|1–3 h/.test(txt('objHint')), txt('objHint'));

  console.log('\n[12] Entradas inválidas y atípicas');
  set('via', 'sublingual'); set('concentracion', '10%'); set('condicion', 'ansiedad'); set('objetivo', 'mantenimiento');
  let malo = 0;
  for (const r of ['', '   ', '-5', '0', '0,0', '1e9', '10% 10%', '%%%', '500', '💚', '10,5 mg/ml']) {
    set('concentracion', r); submit();
    if (/NaN|undefined|null/.test(txt('doseTotal') + txt('conversionDetails') + txt('viaGuide'))) malo++;
  }
  ok('11 concentraciones atípicas sin NaN', malo === 0, malo);
  set('edad', '0'); submit();
  ok('edad 0 rechazada', /edad válida/.test(txt('debug')));
  set('edad', '30'); set('peso', '0'); submit();
  ok('peso 0 rechazado', /peso válido/.test(txt('debug')));
  set('peso', '70'); set('objetivo', 'inventado'); submit();
  ok('objetivo desconocido rechazado', /objetivo válido/.test(txt('debug')), txt('debug'));

  console.log('\n[13] Modal, tema y textos');
  q('helpToggle').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  ok('modal abre', q('helpModal').classList.contains('active'));
  ok('foco en cerrar', doc.activeElement === q('helpClose'));
  doc.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  ok('Escape cierra', !q('helpModal').classList.contains('active'));
  q('legalMore').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  ok('"Leer por qué" abre', q('helpModal').classList.contains('active'));
  q('aceptoCondiciones').checked = true;
  q('aceptoCondiciones').dispatchEvent(new window.Event('change', { bubbles: true }));
  q('helpFooterClose').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  ok('el pie cierra', !q('helpModal').classList.contains('active'));

  /* El selector de tema vive ahora en Ajustes. Sin preferencia guardada y sin
     que jsdom sepa nada del sistema, arranca oscuro. */
  ok('sin preferencia del sistema, arranca en oscuro',
     doc.documentElement.getAttribute('data-theme') === 'dark' &&
     q('ajTema').value === 'auto', [doc.documentElement.getAttribute('data-theme'), q('ajTema').value]);

  q('ajTema').value = 'light';
  q('ajTema').dispatchEvent(new window.Event('change', { bubbles: true }));
  ok('elegir claro quita el atributo y lo guarda',
     doc.documentElement.getAttribute('data-theme') === null &&
     window.localStorage.getItem('cbd-theme') === 'light');

  q('ajTema').value = 'dark';
  q('ajTema').dispatchEvent(new window.Event('change', { bubbles: true }));
  ok('elegir oscuro lo aplica y lo guarda',
     doc.documentElement.getAttribute('data-theme') === 'dark' &&
     window.localStorage.getItem('cbd-theme') === 'dark');

  q('ajTema').value = 'auto';
  q('ajTema').dispatchEvent(new window.Event('change', { bubbles: true }));
  ok('volver a automático borra la preferencia, no la deja fijada',
     window.localStorage.getItem('cbd-theme') === null);

  const m = flat('helpModal');
  ok('sin "1 mg/kg/día en niños"', !/1 mg\/kg\/día en niños/.test(m));
  ok('sin ADI pediátrica', /no establece una ADI para niños/.test(m));
  ok('explica cuántas tomas', /¿Cuántas tomas al día\?/.test(m));
  ok('dice "dos a tres", no tres por defecto', /dos a tres/.test(m));
  ok('§6 sigue citando ≈31 %', /≈31 %/.test(m));

  console.log('\n[15] Avisos de medida imposible o poco práctica');
  set('edad','30'); set('peso','70'); set('condicion','ansiedad'); set('gravedad','moderada');
  set('objetivo','mantenimiento');
  set('via','vapeo'); set('concentracion','50%'); submit();
  ok('vapeo: usa ml, no gotas',
     /mg\/ml/.test(flat('conversionDetails')) && /ml/.test(flat('conversionDetails')) &&
     !/gotas/i.test(flat('conversionDetails')), flat('conversionDetails'));
  ok('vapeo: avisa si el volumen no es medible', /imposible de medir/.test(flat('conversionDetails')));
  set('via','sublingual'); set('concentracion','300%'); submit();
  ok('aceite muy concentrado: avisa de menos de media gota', /media gota/.test(flat('conversionDetails')), flat('conversionDetails'));
  set('via','comida'); set('concentracion','1'); submit();
  ok('producto poco concentrado: sugiere uno más concentrado',
     /necesitarías 45\.6 porciones/.test(flat('conversionDetails')), flat('conversionDetails'));
  set('concentracion','100'); submit();
  ok('porción mayor que la toma: avisa de partirla',
     /menos de una porción/.test(flat('conversionDetails')), flat('conversionDetails'));

  console.log('\n[16] F10 · verificador de interacciones');
  const cajas = doc.querySelectorAll('#iaGrid input[type="checkbox"]');
  ok('se generan las 18 casillas', cajas.length === 18, cajas.length);
  ok('cada casilla tiene etiqueta asociada',
     [].slice.call(cajas).every(c => c.id && doc.querySelector('label[for="' + c.id + '"]')));
  ok('arranca como "ninguno marcado"', /ninguno marcado/.test(txt('iaCount')));
  ok('es un <details> plegable', q('interacciones').tagName === 'DETAILS');
  ok('plegado por defecto', !q('interacciones').hasAttribute('open'));

  const marcar = id => { const c = q('ia-' + id); c.checked = true; c.dispatchEvent(new window.Event('change', { bubbles: true })); };
  const desmarcar = id => { const c = q('ia-' + id); c.checked = false; c.dispatchEvent(new window.Event('change', { bubbles: true })); };
  const contarAlertas = sel => q('alerts').querySelectorAll(sel).length;

  set('edad','30'); set('peso','70'); set('condicion','ansiedad'); set('gravedad','moderada');
  set('via','sublingual'); set('objetivo','mantenimiento'); set('concentracion','10%');
  submit();
  ok('sin medicación no hay aviso de interacción', !/Interacción de riesgo alto/.test(txt('alerts')));

  marcar('anticoag');
  ok('el contador se actualiza', /1 marcado/.test(txt('iaCount')), txt('iaCount'));
  ok('el contador se marca en rojo', q('iaCount').classList.contains('is-on'));
  submit();
  ok('aviso de riesgo alto', /Interacción de riesgo alto/.test(txt('alerts')));
  ok('nombra el grupo', /Anticoagulantes/.test(txt('alerts')));
  ok('explica el riesgo concreto', /sangrado/.test(txt('alerts')));
  ok('usa alert-danger', contarAlertas('.alert-danger') >= 1);
  ok('el aviso de interacción es el primero del bloque',
     /Interacción de riesgo alto/.test(q('alerts').firstElementChild.textContent));

  marcar('ipp'); submit();
  ok('dos grupos: alto + precaución',
     /Interacción de riesgo alto/.test(txt('alerts')) && /Precaución/.test(txt('alerts')));
  ok('el contador dice 2', /2 marcados/.test(txt('iaCount')), txt('iaCount'));

  marcar('antibio'); submit();
  ok('detecta los que reducen el efecto', /reducir el efecto del CBD/.test(txt('alerts')));
  ok('tres bloques de interacción', contarAlertas('.alert-danger, .alert-warning') >= 3);

  desmarcar('anticoag'); desmarcar('ipp'); desmarcar('antibio'); submit();
  ok('al desmarcar desaparecen los avisos', !/Interacción de riesgo alto|Precaución|reducir el efecto/.test(txt('alerts')));

  marcar('inmuno'); submit();
  ok('inmunosupresores citan la exposición a everolimus', /everolimus|2,5 veces/.test(txt('alerts')), txt('alerts').slice(0, 200));
  desmarcar('inmuno');

  console.log('\n[17] Las interacciones llegan al snapshot');
  marcar('benzos'); submit();
  ok('snapshot incluye interacciones',
     Array.isArray(window.cbdUltimo.entrada.interacciones) && window.cbdUltimo.entrada.interacciones.length === 1);
  ok('snapshot guarda el nivel', window.cbdUltimo.entrada.interacciones[0].nivel === 'precaucion');
  desmarcar('benzos'); submit();

  console.log('\n[18] Teclado: Enter no rompe el <details>');
  set('edad','30'); set('peso','70'); set('condicion','ansiedad'); set('gravedad','moderada');
  set('via','sublingual'); set('objetivo','mantenimiento'); set('concentracion','10%');
  submit();
  const antes = txt('doseTotal');
  const sum = q('interacciones').querySelector('summary');
  sum.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  ok('Enter sobre el resumen no lanza el cálculo', txt('doseTotal') === antes && !q('results').classList.contains('is-stale'));
  q('peso').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  ok('Enter sobre un campo sí calcula', !q('results').classList.contains('is-stale'), q('results').className);

  console.log('\n[19] Saneamiento · resultados que no mienten');
  set('edad','30'); set('peso','70'); set('condicion','ansiedad'); set('gravedad','moderada');
  set('via','sublingual'); set('objetivo','manana_noche'); set('concentracion','10%');
  submit();
  ok('resultado visible tras calcular', q('results').style.display === 'block');
  ok('sin marca de obsoleto', !q('results').classList.contains('is-stale'));
  ok('el aviso de obsoleto está oculto', window.getComputedStyle(q('results').querySelector('.stale-flag')).display === 'none');

  set('peso','140');
  ok('cambiar un dato marca el resultado como obsoleto', q('results').classList.contains('is-stale'));
  submit();
  ok('recalcular quita la marca', !q('results').classList.contains('is-stale'));
  ok('y actualiza la cifra', txt('doseTotal') === '70.0', txt('doseTotal'));

  set('edad','0'); submit();
  ok('un error oculta el resultado', q('results').style.display === 'none');
  ok('y no queda cifra vieja a la vista', !q('results').classList.contains('is-stale'));
  set('edad','30'); set('peso','70'); submit();
  ok('vuelve a mostrarse al corregir', q('results').style.display === 'block');

  console.log('\n[20] Saneamiento · formulario y estilos');
  ok('el campo «sexo» ya no existe', !q('sexo'));
  ok('la vía ocupa el ancho completo', q('via').closest('div').classList.contains('full'));
  const css = [].slice.call(doc.querySelectorAll('style')).map(n => n.textContent).join('');
  ok('existe el token de borde de controles', /--input-border/.test(css));
  ok('el borde de los campos ya no usa --border', /border: 1px solid var\(--input-border\)/.test(css));
  ok('hay hoja de impresión', /@media print/.test(css));
  ok('el título lleva versión', /·\s*v\d{6}-\d{4}$/.test(doc.title), doc.title);
  ok('el título usa la versión de la app, no una copia a mano',
     doc.title === 'Calculadora de dosis de CBD · ' + window.cbdAppVersion, doc.title);

  console.log('\n[21] S3 · la ADI es referencia, no alerta');
  desmarcar('anticoag'); desmarcar('ipp'); desmarcar('antibio');
  set('peso','70'); set('condicion','ansiedad'); set('gravedad','moderada'); set('via','sublingual');
  set('concentracion','10%'); submit();
  ok('la referencia FSA se muestra siempre', /Referencia FSA/.test(txt('doseRef')) && /10\.5 mg\/día/.test(txt('doseRef')), txt('doseRef'));
  ok('dice que no es un techo terapéutico', /techo terapéutico/.test(txt('doseRef')));
  ok('ya no hay alerta de ADI', !/ingesta diaria aceptable/.test(txt('alerts')));
  ok('bajo el umbral, mensaje verde', /Por debajo del umbral/.test(txt('alerts')));

  set('condicion','dolor_cronico'); submit();
  ok('sobre el umbral, aviso ámbar', /supera el umbral/.test(txt('alerts')));
  ok('contextualiza: dosis alta esperable en dolor crónico',
     /dolor crónico es habitual/.test(txt('alerts')), txt('alerts').slice(0, 220));
  ok('exige supervisión médica', /supervisión médica/.test(txt('alerts')));

  set('condicion','epilepsia'); submit();
  ok('epilepsia también se contextualiza', /epilepsia es habitual/.test(txt('alerts')));

  set('condicion','ansiedad'); set('peso','250'); set('gravedad','severa'); submit();
  ok('fuera de las indicaciones de dosis alta, avisa de que es alta',
     /es una dosis alta/.test(txt('alerts')), txt('alerts').slice(0, 200));

  set('peso','70'); set('gravedad','moderada');
  set('via','vapeo'); set('concentracion','50%'); submit();
  ok('la referencia se recalcula con el peso', /10\.5 mg\/día/.test(txt('doseRef')));

  console.log('\n[22] F03 · glosario en línea');
  set('peso','70'); set('condicion','dolor_cronico'); set('gravedad','moderada');
  set('via','sublingual'); set('concentracion','10%'); submit();
  const terms = [].slice.call(q('results').querySelectorAll('.term'));
  ok('hay términos desplegables', terms.length >= 4, terms.length);
  ok('todos son botones (no enlaces ni submit)', terms.every(t => t.tagName === 'BUTTON' && t.type === 'button'));
  ok('todos con aria-expanded=false', terms.every(t => t.getAttribute('aria-expanded') === 'false'));
  ok('el resultado queda fuera del formulario', !q('cbdForm').contains(q('results')));

  const t0 = terms[0];
  const id0 = t0.getAttribute('data-term');
  const defDe = b => b.parentNode.querySelector('.term-def[data-for="' + b.getAttribute('data-term') + '"]');
  t0.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  ok('al pulsar aparece la definición', !!defDe(t0));
  ok('la definición va al final del párrafo', defDe(t0) && defDe(t0).parentNode.lastElementChild === defDe(t0));
  ok('marca aria-expanded=true', t0.getAttribute('aria-expanded') === 'true');
  ok('la definición no está vacía', defDe(t0).textContent.length > 40);
  ok('la definición tiene role=note', defDe(t0).getAttribute('role') === 'note');
  t0.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  ok('al volver a pulsar se cierra', !defDe(t0));
  ok('vuelve a aria-expanded=false', t0.getAttribute('aria-expanded') === 'false');

  ok('hay término de ADI junto a la referencia', !!q('results').querySelector('.term[data-term="adi"]'));
  ok('hay término de mg/kg', !!q('results').querySelector('.term[data-term="mg-kg"]'));
  ok('hay término de umbral en el aviso', !!q('alerts').querySelector('.term[data-term="umbral"]'));

  set('via','comida'); set('concentracion','20'); submit();
  ok('«efecto de primer paso» solo aparece en la vía oral',
     !!q('viaGuide').querySelector('.term[data-term="primer-paso"]'));
  set('via','sublingual'); set('concentracion','10%'); submit();
  ok('y no en la sublingual', !q('viaGuide').querySelector('.term[data-term="primer-paso"]'));

  const gl = q('glosarioModal');
  ok('el modal tiene el glosario', gl && gl.querySelectorAll('dt').length === 5, gl && gl.querySelectorAll('dt').length);
  ok('las 5 definiciones están completas',
     [].slice.call(gl.querySelectorAll('dd')).every(dd => dd.textContent.length > 50));
  const secciones = [].slice.call(q('helpModal').querySelectorAll('h3')).map(h => h.textContent);
  ok('el glosario es la sección 8 y el aviso final la 9',
     /^8\. Glosario/.test(secciones[7]) && /^9\. Aviso final/.test(secciones[8]), secciones.slice(7));

  console.log('\n[23] F05 · conversor de unidades');
  const cv = q('conversor');
  ok('el conversor existe y está plegado', cv && cv.tagName === 'DETAILS' && !cv.hasAttribute('open'));
  ok('queda fuera del formulario', !q('cbdForm').contains(cv));
  const campos = ['cvGotas','cvMl','cvMg','cvConc','cvGotasMl'];
  ok('cinco campos con etiqueta', campos.every(id => q(id) && doc.querySelector('label[for="' + id + '"]')));

  const escribir = (id, v) => { const n = q(id); n.value = v; n.dispatchEvent(new window.Event('input', { bubbles: true })); };
  const leer = id => q(id).value;

  escribir('cvGotasMl','20'); escribir('cvConc','10%'); escribir('cvGotas','7');
  ok('7 gotas al 10% son 0,35 ml', leer('cvMl') === '0.35', leer('cvMl'));
  ok('7 gotas al 10% son 35,0 mg', leer('cvMg') === '35.0', leer('cvMg'));
  ok('el resumen da 5,00 mg por gota', /1 gota ≈ 5\.00 mg/.test(txt('cvResumen')), txt('cvResumen'));

  escribir('cvMl','1');
  ok('1 ml son 20 gotas', leer('cvGotas') === '20.0', leer('cvGotas'));
  ok('1 ml al 10% son 100 mg', leer('cvMg') === '100.0', leer('cvMg'));

  escribir('cvMg','50');
  ok('50 mg son 0,5 ml', parseFloat(leer('cvMl')) === 0.5, leer('cvMl'));
  ok('50 mg son 10 gotas', leer('cvGotas') === '10.0', leer('cvGotas'));

  escribir('cvGotasMl','25'); escribir('cvMl','1');
  ok('con 25 gotas/ml, 1 ml son 25 gotas', leer('cvGotas') === '25.0', leer('cvGotas'));
  ok('y la gota pasa a 4,00 mg', /4\.00 mg/.test(txt('cvResumen')), txt('cvResumen'));

  escribir('cvGotasMl','20'); escribir('cvConc','100 mg/ml'); escribir('cvGotas','20');
  ok('20 gotas de 100 mg/ml son 100 mg', leer('cvMg') === '100.0', leer('cvMg'));

  escribir('cvConc','');
  ok('sin concentración no inventa miligramos', leer('cvMg') === '');
  ok('y lo explica', /Introduce la concentración/.test(txt('cvResumen')));
  escribir('cvGotas','10');
  ok('pero gotas y ml siguen convirtiéndose', leer('cvMl') === '0.50', leer('cvMl'));

  escribir('cvConc','10%'); escribir('cvGotas','-3');
  ok('un valor negativo se rechaza', leer('cvMl') === '' && leer('cvMg') === '');

  console.log('\n[24] El conversor no toca la dosis');
  set('peso','70'); set('condicion','ansiedad'); set('gravedad','moderada');
  set('via','sublingual'); set('concentracion','10%'); submit();
  const dosisAntes = txt('doseTotal');
  escribir('cvGotasMl','25'); escribir('cvGotas','3');
  ok('la dosis calculada no cambia', txt('doseTotal') === dosisAntes, [dosisAntes, txt('doseTotal')]);
  ok('el resultado no se marca obsoleto por usar el conversor', !q('results').classList.contains('is-stale'));

  console.log('\n[45] F12 · shell de pestañas');
  const barra = doc.querySelector('.pestanas');
  const tabCalc = q('pestCalculadora'), tabHerr = q('pestHerramientas');
  ok('hay una barra de pestañas con dos pestañas',
     !!barra && barra.getAttribute('role') === 'tablist' &&
     barra.querySelectorAll('[role="tab"]').length === 2);
  ok('cada pestaña apunta a su panel con aria-controls',
     tabCalc.getAttribute('aria-controls') === 'panelCalculadora' &&
     tabHerr.getAttribute('aria-controls') === 'panelHerramientas');
  ok('los dos paneles son tabpanel',
     q('panelCalculadora').getAttribute('role') === 'tabpanel' &&
     q('panelHerramientas').getAttribute('role') === 'tabpanel');
  ok('arranca en la calculadora',
     tabCalc.getAttribute('aria-selected') === 'true' && !q('panelCalculadora').hidden &&
     q('panelHerramientas').hidden === true);
  ok('solo la pestaña activa entra en el orden de tabulación',
     tabCalc.tabIndex === 0 && tabHerr.tabIndex === -1);

  tabHerr.click();
  ok('al pulsar Herramientas se muestra su panel',
     !q('panelHerramientas').hidden && q('panelCalculadora').hidden === true);
  ok('con aria-selected coherente',
     tabHerr.getAttribute('aria-selected') === 'true' &&
     tabCalc.getAttribute('aria-selected') === 'false');
  ok('el conversor vive en la pestaña Herramientas',
     q('conversor').closest('.pestana-panel').id === 'panelHerramientas');
  ok('la pestaña activa se recuerda',
     window.localStorage.getItem('cbdPestana') === 'pestHerramientas',
     window.localStorage.getItem('cbdPestana'));

  tabHerr.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  ok('la flecha derecha da la vuelta a la primera', tabCalc.getAttribute('aria-selected') === 'true');
  ok('y el panel cambia con ella', !q('panelCalculadora').hidden && q('panelHerramientas').hidden === true);
  tabCalc.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
  ok('la flecha izquierda también circula', tabHerr.getAttribute('aria-selected') === 'true');
  tabHerr.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
  ok('Inicio lleva a la primera', tabCalc.getAttribute('aria-selected') === 'true');
  tabCalc.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'End', bubbles: true }));
  ok('Fin lleva a la última', tabHerr.getAttribute('aria-selected') === 'true');
  tabCalc.click();
  ok('volver a Calculadora deja el formulario a la vista',
     !q('panelCalculadora').hidden && q('panelHerramientas').hidden === true);

  const cssF12 = [].slice.call(doc.querySelectorAll('style')).map(n => n.textContent).join('');
  ok('existen los tokens de espaciado y tipografía',
     /--space-3\s*:/.test(cssF12) && /--font-base\s*:/.test(cssF12));
  ok('imprimir no puede dejar el papel en blanco desde Herramientas',
     /\.pestana-panel\[hidden\]\s*{[^}]*display:\s*block/.test(cssF12));

  /* Persistencia entre visitas de la pestaña activa (instancia aparte). */
  const domP = new JSDOM(html, {
    runScripts: 'dangerously', url: 'http://localhost/', pretendToBeVisual: true,
    beforeParse(w) {
      w.localStorage.setItem('cbd-aviso', '1');
      w.localStorage.setItem('cbdPestana', 'pestHerramientas');
    },
  });
  domP.window.addEventListener('load', () => setTimeout(() => {
    const dP = domP.window.document;
    ok('al volver, se abre en la pestaña que estaba',
       dP.getElementById('pestHerramientas').getAttribute('aria-selected') === 'true' &&
       dP.getElementById('panelHerramientas').hidden === false);
    ok('y la calculadora sigue entera detrás',
       dP.getElementById('panelCalculadora').hidden === true && !!dP.getElementById('calcBtn'));
  }, 20));

  console.log('\n[46] F13 · comestibles y recetas');
  const ed = q('comestibles');
  ok('el bloque existe y arranca plegado', ed && ed.tagName === 'DETAILS' && !ed.hasAttribute('open'));
  ok('vive en la pestaña Herramientas', ed.closest('.pestana-panel').id === 'panelHerramientas');
  ok('las raciones arrancan en una: no se inventa un reparto', leer('edRaciones') === '1');

  ed.open = true;
  ed.dispatchEvent(new window.Event('toggle'));
  ok('al abrirlo no hereda la concentración del formulario (ahí son mg por porción)',
     leer('edConc') === '', leer('edConc'));

  escribir('edMg', '1000'); escribir('edRaciones', '10');
  ok('1000 mg en 10 raciones son 100 mg por ración',
     /^100 mg de CBD por ración · 1000 mg en total\./.test(flat('edResumen')), flat('edResumen'));
  ok('el contador del bloque lo resume', txt('edEstado') === '100 mg/ración', txt('edEstado'));

  escribir('edRaciones', '3');
  ok('un reparto que no da entero muestra un decimal',
     /333\.3 mg de CBD por ración/.test(flat('edResumen')), flat('edResumen'));

  escribir('edMg', '0');
  ok('sin CBD no hay resultado, y lo dice', /Escribe cuánto CBD/.test(flat('edResumen')));

  escribir('edMg', '1000'); escribir('edRaciones', '0');
  ok('sin raciones no se divide por cero',
     /cuántas raciones/.test(flat('edResumen')) && txt('edEstado') === 'faltan raciones');

  escribir('edRaciones', '10');
  q('edModo').value = 'aceite';
  q('edModo').dispatchEvent(new window.Event('change', { bubbles: true }));
  ok('el modo aceite cambia los campos visibles',
     q('edCampoMg').classList.contains('is-hidden') &&
     !q('edCampoMl').classList.contains('is-hidden') &&
     !q('edCampoConc').classList.contains('is-hidden'));

  escribir('edMl', '10'); escribir('edConc', '100 mg/ml');
  ok('10 ml a 100 mg/ml son los mismos 100 mg por ración',
     /100 mg de CBD por ración/.test(flat('edResumen')), flat('edResumen'));
  escribir('edConc', '10%');
  ok('el 10 % se lee igual que 100 mg/ml',
     /100 mg de CBD por ración/.test(flat('edResumen')), flat('edResumen'));

  ok('una ración de 100 mg avisa de que pasa la referencia de la FSA (70 kg → 10,5 mg/día)',
     /10\.5 mg\/día/.test(flat('edResumen')) && /no un techo terapéutico/.test(flat('edResumen')),
     flat('edResumen'));

  const tomaActual = window.cbdUltimo.dosisPorToma;
  q('edModo').value = 'mg';
  q('edModo').dispatchEvent(new window.Event('change', { bubbles: true }));
  escribir('edMg', String(tomaActual)); escribir('edRaciones', '2');
  ok('media dosis por ración: dos raciones son una toma',
     /son 2 raciones/.test(flat('edResumen')), flat('edResumen'));

  escribir('edMg', String(tomaActual * 2)); escribir('edRaciones', '1');
  ok('una ración que pasa la dosis calculada lo dice',
     /supera tu dosis calculada/.test(flat('edResumen')), flat('edResumen'));

  const dosisAntesEd = txt('doseTotal');
  escribir('edMg', '500');
  ok('el reparto no toca la dosis calculada', txt('doseTotal') === dosisAntesEd);

  /* El reparto se refresca solo cuando cambia el cálculo (peso → otra dosis). */
  escribir('edMg', '1000'); escribir('edRaciones', '1');
  set('peso', '100'); submit();
  const nuevaToma = window.cbdUltimo.dosisPorToma;
  const tomaEnTexto = parseFloat((flat('edResumen').match(/\(([\d.]+) mg por toma\)/) || [])[1]);
  ok('al recalcular la dosis, el reparto se actualiza solo',
     Math.abs(tomaEnTexto - nuevaToma) < 0.05, [tomaEnTexto, nuevaToma, flat('edResumen')]);
  set('peso', '70'); submit();

  console.log('\n[47] F14 · tópicos: cremas y bálsamos');
  const tb = q('topicos');
  ok('el bloque existe y arranca plegado', tb && tb.tagName === 'DETAILS' && !tb.hasAttribute('open'));
  ok('vive en la pestaña Herramientas', tb.closest('.pestana-panel').id === 'panelHerramientas');
  ok('el contador arranca sin cifra, solo con la unidad', txt('tbEstado') === 'mg/ml', txt('tbEstado'));

  escribir('tbMg', '1000'); escribir('tbBase', '100');
  ok('1000 mg en 100 ml son 10 mg/ml',
     /^10 mg\/ml · 1000 mg de CBD en 100 ml\.$/.test(flat('tbResumen')), flat('tbResumen'));
  ok('el contador da la concentración', txt('tbEstado') === '10 mg/ml', txt('tbEstado'));

  escribir('tbAplic', '1');
  ok('con 1 ml por aplicación son 10 mg por aplicación',
     /10 mg por aplicación/.test(flat('tbResumen')), flat('tbResumen'));
  ok('y el bote da 100 aplicaciones', /da 100 aplicaciones/.test(flat('tbResumen')), flat('tbResumen'));

  escribir('tbAplic', '200');
  ok('una aplicación mayor que el bote se avisa',
     /mayor que el bote entero/.test(flat('tbResumen')), flat('tbResumen'));

  q('tbUnidad').value = 'g';
  q('tbUnidad').dispatchEvent(new window.Event('change', { bubbles: true }));
  escribir('tbAplic', '');
  ok('en gramos se añade el % p/p exacto (1000 mg en 100 g = 1 %)',
     /10 mg\/g/.test(flat('tbResumen')) && /1 % p\/p/.test(flat('tbResumen')), flat('tbResumen'));
  ok('el contador lleva las dos lecturas', txt('tbEstado') === '10 mg/g · 1 %', txt('tbEstado'));

  q('tbModo').value = 'objetivo';
  q('tbModo').dispatchEvent(new window.Event('change', { bubbles: true }));
  ok('el modo objetivo cambia los campos visibles',
     q('tbCampoMg').classList.contains('is-hidden') &&
     !q('tbCampoObj').classList.contains('is-hidden'));
  escribir('tbObjetivo', '10');
  ok('para 10 mg/g en 100 g hacen falta 1000 mg (1 g)',
     /^Para 10 mg\/g en 100 g necesitas 1000 mg de CBD \(1 g\)\.$/.test(flat('tbResumen')),
     flat('tbResumen'));

  escribir('tbObjetivo', '0');
  ok('sin concentración buscada no inventa', /concentración que buscas/.test(flat('tbResumen')));

  q('tbModo').value = 'mezcla';
  q('tbModo').dispatchEvent(new window.Event('change', { bubbles: true }));
  q('tbUnidad').value = 'ml';
  q('tbUnidad').dispatchEvent(new window.Event('change', { bubbles: true }));
  escribir('tbMg', '');
  ok('sin CBD no calcula', /cuánto CBD añades/.test(flat('tbResumen')));
  escribir('tbMg', '1000'); escribir('tbBase', '');
  ok('sin base no calcula', /cuánta base/.test(flat('tbResumen')));

  q('tbBase').value = '0';
  q('tbBase').dispatchEvent(new window.Event('input', { bubbles: true }));
  ok('una base de cero no se usa como divisor', /cuánta base/.test(flat('tbResumen')));

  const dosisAntesTb = txt('doseTotal');
  escribir('tbMg', '500'); escribir('tbBase', '50');
  ok('los tópicos no tocan la dosis calculada', txt('doseTotal') === dosisAntesTb);
  ok('500 mg en 50 ml siguen siendo 10 mg/ml',
     /^10 mg\/ml/.test(flat('tbResumen')), flat('tbResumen'));

  console.log('\n[25] Herencia de la concentración');
  q('cvConc').value = '';
  cv.open = true;
  cv.dispatchEvent(new window.Event('toggle'));
  ok('al abrirlo toma la concentración del formulario', q('cvConc').value === '10%', q('cvConc').value);

  console.log('\n[26] Consentimiento: la casilla habilita el botón');
  window.localStorage.removeItem('cbd-aviso');
  q('legalBanner').classList.remove('is-hidden');
  const casilla = q('aceptoCondiciones');
  const botonAceptar = q('helpFooterClose');
  casilla.checked = false;
  casilla.dispatchEvent(new window.Event('change', { bubbles: true }));
  ok('la casilla existe y está sin marcar', !!casilla && casilla.checked === false);
  ok('tiene etiqueta asociada', !!doc.querySelector('label[for="aceptoCondiciones"]'));
  ok('el botón arranca desactivado', botonAceptar.disabled === true);

  q('helpToggle').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  botonAceptar.click();
  ok('pulsar el botón desactivado no acepta',
     !window.localStorage.getItem('cbd-aviso') && !q('legalBanner').classList.contains('is-hidden'));
  botonAceptar.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  ok('ni con un evento sintético (guarda propia)',
     !window.localStorage.getItem('cbd-aviso'));
  q('helpClose').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  ok('cerrar con ✕ tampoco', !window.localStorage.getItem('cbd-aviso'));

  q('helpToggle').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  doc.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  ok('Escape tampoco', !window.localStorage.getItem('cbd-aviso'));

  q('legalMore').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  casilla.checked = true;
  casilla.dispatchEvent(new window.Event('change', { bubbles: true }));
  ok('marcar la casilla habilita el botón', botonAceptar.disabled === false);
  casilla.checked = false;
  casilla.dispatchEvent(new window.Event('change', { bubbles: true }));
  ok('desmarcarla lo vuelve a desactivar', botonAceptar.disabled === true);
  casilla.checked = true;
  casilla.dispatchEvent(new window.Event('change', { bubbles: true }));

  botonAceptar.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  ok('con la casilla marcada sí acepta', window.localStorage.getItem('cbd-aviso') === '1');
  ok('y oculta el aviso', q('legalBanner').classList.contains('is-hidden'));
  ok('deja de ocupar espacio', window.getComputedStyle(q('legalBanner')).display === 'none');
  ok('el modal se cierra', !q('helpModal').classList.contains('active'));
  ok('el mensaje del pie sigue ahí',
     /no sustituye el consejo médico/i.test(flatText(doc.querySelector('.disclaimer'))));
  set('edad','15'); submit();
  ok('aceptado, una edad menor no resucita el aviso', q('legalBanner').classList.contains('is-hidden'));
  ok('pero el resultado sí avisa', /Menor de edad/.test(txt('alerts')));
  set('edad','30');

  console.log('\n[29] Retirar la aceptación la revoca');
  const caja29 = q('aceptoCondiciones');
  const click29 = el => el.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  const marcar29 = v => {
    caja29.checked = v;
    caja29.dispatchEvent(new window.Event('change', { bubbles: true }));
  };

  ok('partimos de una aceptación vigente', window.localStorage.getItem('cbd-aviso') === '1');
  marcar29(false);
  ok('desmarcar borra la aceptación guardada', window.localStorage.getItem('cbd-aviso') === null);
  ok('y devuelve el aviso a la vista', !q('legalBanner').classList.contains('is-hidden'));
  ok('volviendo a ocupar espacio', window.getComputedStyle(q('legalBanner')).display !== 'none');

  marcar29(true);
  ok('volver a marcarla no acepta por sí sola', window.localStorage.getItem('cbd-aviso') === null);
  ok('pero habilita el botón', q('helpFooterClose').disabled === false);
  click29(q('helpToggle'));
  click29(q('helpFooterClose'));
  ok('al pulsar «Entendido» se acepta otra vez', window.localStorage.getItem('cbd-aviso') === '1');
  ok('y el aviso vuelve a ocultarse', q('legalBanner').classList.contains('is-hidden'));

  set('edad','15');
  click29(q('helpToggle'));
  marcar29(false);
  ok('con edad menor, el aviso reaparece en estado de peligro',
     !q('legalBanner').classList.contains('is-hidden') &&
     q('legalBanner').classList.contains('is-minor'));
  ok('y con el texto de menor',
     /menor de 18 años/.test(txt('legalBannerText')));
  marcar29(true);
  click29(q('helpFooterClose'));
  set('edad','30');
  ok('se puede volver a aceptar y el aviso se oculta',
     window.localStorage.getItem('cbd-aviso') === '1' &&
     q('legalBanner').classList.contains('is-hidden'));

  console.log('\n[30] La tarjeta no se estira hasta el borde de la ventana');
  const csBody = window.getComputedStyle(doc.body);
  ok('el body alinea arriba, no estira', csBody.alignItems === 'flex-start', csBody.alignItems);
  ok('sigue centrando en horizontal', csBody.justifyContent === 'center');
  const app = doc.querySelector('.app');
  ok('el pie es el último elemento de la tarjeta',
     app.lastElementChild.classList.contains('pie-app'), app.lastElementChild.className);
  const pie = app.lastElementChild;
  ok('el pie lleva versión, copyright y licencia MIT',
     /© 2026/.test(pie.textContent) && /MIT/.test(pie.textContent) &&
     /v\d{6}-\d{4}/.test(pie.textContent), pie.textContent.replace(/\s+/g, ' ').trim());
  ok('y enlaza el repositorio',
     !!pie.querySelector('a[href="https://github.com/carlymx/calculadora-cbd"]'));
  ok('el aviso de que es informativa sigue justo encima',
     app.lastElementChild.previousElementSibling.classList.contains('disclaimer'));
  ok('la tarjeta no lleva relleno extra al final', !/\.app\s*\{[^}]*padding-bottom/.test(
     [].slice.call(doc.querySelectorAll('style')).map(n => n.textContent).join('')));

  console.log('\n[14] Higiene');
  ok('sin estilos inline en avisos/detalles/guía',
     ![].slice.call(doc.querySelectorAll('#alerts *, #conversionDetails *, #viaGuide *'))
       .some(n => n.getAttribute && n.getAttribute('style')));
  ok('sin errores jsdom acumulados', errors.length === 0, errors.slice(0, 3));

  console.log('\n[28] Puerta de lectura: la casilla no aparece hasta el final');
  const dom3 = new JSDOM(html, {
    runScripts: 'dangerously', url: 'http://localhost/', pretendToBeVisual: true,
  });
  dom3.window.addEventListener('load', () => setTimeout(() => {
    const d3 = dom3.window.document;
    const cuerpo3 = d3.querySelector('.modal-body');
    let _top = 0;
    Object.defineProperty(cuerpo3, 'scrollHeight', { value: 1000, configurable: true });
    Object.defineProperty(cuerpo3, 'clientHeight', { value: 400, configurable: true });
    Object.defineProperty(cuerpo3, 'scrollTop', {
      get: () => _top, set: v => { _top = v; }, configurable: true,
    });

    d3.getElementById('helpToggle').dispatchEvent(new dom3.window.MouseEvent('click', { bubbles: true }));
    ok('con texto largo la casilla no se ve', d3.getElementById('consentLabel').hidden === true);
    ok('se muestra la indicación de desplazarse', d3.getElementById('consentGate').hidden === false);
    ok('la indicación se anuncia (aria-live)',
       d3.getElementById('consentGate').getAttribute('aria-live') === 'polite');
    ok('el botón sigue bloqueado', d3.getElementById('helpFooterClose').disabled === true);
    ok('la zona con scroll es enfocable (teclado y lector de pantalla)',
       d3.querySelector('.modal-body').getAttribute('tabindex') === '0');

    _top = 200;
    cuerpo3.dispatchEvent(new dom3.window.Event('scroll'));
    ok('a mitad del texto sigue oculta', d3.getElementById('consentLabel').hidden === true);

    _top = 600;
    cuerpo3.dispatchEvent(new dom3.window.Event('scroll'));
    ok('al llegar al final aparece la casilla', d3.getElementById('consentLabel').hidden === false);
    ok('y desaparece la indicación', d3.getElementById('consentGate').hidden === true);
    ok('pero el botón sigue desactivado hasta marcarla',
       d3.getElementById('helpFooterClose').disabled === true);

    d3.getElementById('aceptoCondiciones').checked = true;
    d3.getElementById('aceptoCondiciones').dispatchEvent(new dom3.window.Event('change', { bubbles: true }));
    ok('al marcarla se habilita', d3.getElementById('helpFooterClose').disabled === false);

  console.log('\n[31] Almacén: el documento versionado');
  const A = window.cbdAlmacen;
  const LS = window.localStorage;
  ok('la capa ALMACÉN está expuesta', !!A && typeof A.exportar === 'function');
  ok('y los perfiles también', typeof A.crearPerfil === 'function' && A.perfiles().length >= 1);
  ok('el documento se cargó al arrancar', ['ok', 'nuevo', 'migrado'].indexOf(A.estado()) !== -1, A.estado());
  ok('el documento empieza en el esquema actual', A.datos().schema === A.SCHEMA_ACTUAL);

  const base31 = { edad: '30', peso: '70', via: 'sublingual', condicion: 'ansiedad',
                   gravedad: 'moderada', objetivo: 'manana_noche', concentracion: '10%' };
  const aplicar31 = o => Object.keys(o).forEach(k => set(k, o[k]));

  A.datos().historial.length = 0;
  A.guardar();
  aplicar31(base31);
  submit();

  const h1 = A.historialVisible();
  ok('al calcular se materializa una entrada', h1.length === 1, h1.length);
  const e1 = h1[0];
  ok('la entrada lleva perfil, instante y versión de motor',
     typeof e1.perfilId === 'string' && typeof e1.t === 'number' && e1.motor === A.MOTOR_ACTUAL);
  ok('guarda los datos del formulario', e1.entrada.peso === 70 && e1.entrada.via === 'sublingual');
  ok('guarda la salida, no solo la entrada',
     Math.abs(e1.salida.dosisDiaria - parseFloat(txt('doseTotal'))) < 0.05,
     [e1.salida.dosisDiaria, txt('doseTotal')]);
  ok('guarda el desfase local para el calendario', typeof e1.offsetMin === 'number');

  submit();
  ok('volver a calcular lo mismo no duplica', A.historialVisible().length === 1, A.historialVisible().length);

  aplicar31({ peso: '80' });
  submit();
  ok('cambiar el peso sí crea otra entrada', A.historialVisible().length === 2, A.historialVisible().length);

  ok('se puede borrar una entrada concreta',
     A.borrarHistorial(A.historialVisible()[0].id) === true && A.historialVisible().length === 1);

  A.datos().historial.length = 0;
  A.guardar();
  for (let i = 1; i <= 55; i++) { aplicar31({ peso: String(60 + i) }); submit(); }
  ok('el historial se corta en 50 por perfil', A.historialVisible().length === 50, A.historialVisible().length);

  const copia = A.exportar();
  const env = JSON.parse(copia);
  ok('la exportación es un JSON con envoltorio y esquema',
     env.app === 'calculadora-cbd' && env.schema === A.SCHEMA_ACTUAL && env.datos.historial.length === 50);
  const fusion = A.importar(copia, 'fusionar');
  ok('importar la propia copia no duplica ni pierde nada',
     fusion.ok && fusion.nuevas === 0 && fusion.actualizadas === 0 && A.historialVisible().length === 50,
     fusion);
  ok('rechaza un archivo que no es suyo',
     A.importar('{"hola":1}', 'fusionar').ok === false);

  LS.setItem('cbd:d', '{esto no es json');
  A.cargar();
  ok('un documento corrupto no rompe la app', A.estado() === 'corrupto', A.estado());
  ok('y el texto original queda a salvo para rescatar',
     LS.getItem('cbd:d.rescate') === '{esto no es json');

  const futuro = JSON.stringify({ app: 'calculadora-cbd', schema: 99,
    perfiles: [{ id: 'p_local', nombre: 'Yo', tipo: 'personal', creado: 1 }],
    perfilActivo: 'p_local', historial: [], diario: [], misterioso: 'de otra versión' });
  LS.setItem('cbd:d', futuro);
  A.cargar();
  aplicar31({ peso: '70' });
  submit();
  ok('un documento de esquema más nuevo se lee', A.estado() === 'futuro', A.estado());
  ok('y no se escribe encima', LS.getItem('cbd:d') === futuro);
  ok('la calculadora sigue funcionando con él', txt('doseTotal') !== '', txt('doseTotal'));

  LS.setItem('cbd:d', JSON.stringify({ historial: [], diario: [] }));
  A.cargar();
  ok('un documento sin esquema se migra al actual',
     A.estado() === 'migrado' && A.datos().schema === A.SCHEMA_ACTUAL, A.estado());
  ok('la migración suple el perfil que faltaba', A.datos().perfiles.length === 1);
  ok('y conserva lo que no entiende', (() => {
       A.datos().misterioso = 'x'; A.guardar();
       return JSON.parse(LS.getItem('cbd:d')).misterioso === 'x';
     })());

  LS.setItem('cbd:modo', 'mostrador');
  A.datos().historial.length = 0;
  A.guardar();
  aplicar31({ peso: '70' });
  submit();
  ok('en modo mostrador el historial vive en memoria',
     A.historialVisible().length === 1, A.historialVisible().length);
  ok('y no se escribe nada en el documento',
     JSON.parse(LS.getItem('cbd:d')).historial.length === 0);
  ok('el perfil del historial efímero no ensucia el documento',
     A.historialVisible()[0].perfilId === 'p_mostrador');
  A.setMostrador(false);
  ok('al salir del mostrador la memoria se vacía', A.historialVisible().length === 0);

  LS.removeItem('cbd:d');
  LS.removeItem('cbd:d.rescate');
  A.cargar();

  console.log('\n[32] F04 · historial visible');
  const H = q('historial');
  const HL = q('histLista');
  ok('el bloque existe', !!H && !!HL);

  aplicar31(base31);
  submit();

  ok('tras calcular aparece', !H.classList.contains('is-hidden'));
  ok('y ocupa sitio de verdad', window.getComputedStyle(H).display !== 'none',
     window.getComputedStyle(H).display);
  ok('el contador dice «1 cálculo»', flat('histEstado') === '1 cálculo', flat('histEstado'));
  ok('con una sola fila', HL.querySelectorAll('.hist-item').length === 1);
  ok('muestra la dosis por toma', /17\.5 mg por toma/.test(flatText(HL)), flatText(HL));
  ok('y el reparto diario', /2 tomas · 35\.0 mg\/día/.test(flatText(HL)), flatText(HL));
  ok('y el contexto en lenguaje normal',
     /70 kg · Sublingual · Ansiedad/.test(flatText(HL)), flatText(HL));
  const fecha32 = flatText(HL.querySelector('.hist-cuando'));
  ok('con fecha y hora', /^\d\d\/\d\d · \d\d:\d\d$/.test(fecha32), fecha32);
  ok('el botón de borrar se anuncia con texto, no con un aspa suelta',
     /^Borrar el cálculo de \d\d\/\d\d · \d\d:\d\d, 17\.5 mg por toma$/.test(
       HL.querySelector('.hist-del').getAttribute('aria-label')),
     HL.querySelector('.hist-del').getAttribute('aria-label'));

  HL.querySelector('.hist-del').click();
  ok('el primer clic solo pide confirmación',
     HL.querySelector('.hist-item').classList.contains('is-confirming'));
  ok('y no borra nada', A.historialVisible().length === 1);

  HL.querySelector('.hist-no').click();
  ok('cancelar la deja como estaba',
     A.historialVisible().length === 1 &&
     !HL.querySelector('.hist-item').classList.contains('is-confirming'));

  HL.querySelector('.hist-del').click();
  HL.querySelector('.hist-si').click();
  ok('confirmar borra la entrada', A.historialVisible().length === 0);
  ok('y el bloque vuelve a ocultarse', H.classList.contains('is-hidden'));
  ok('sin dejar hueco', window.getComputedStyle(H).display === 'none',
     window.getComputedStyle(H).display);

  aplicar31({ peso: '70' }); submit();
  aplicar31({ peso: '80' }); submit();
  ok('con dos cálculos hay dos filas', HL.querySelectorAll('.hist-item').length === 2);
  ok('el más reciente va arriba',
     /80 kg/.test(flatText(HL.querySelector('.hist-item'))),
     flatText(HL.querySelector('.hist-item')));
  ok('el contador los cuenta', flat('histEstado') === '2 cálculos', flat('histEstado'));

  HL.querySelectorAll('.hist-item')[0].querySelector('.hist-del').click();
  HL.querySelector('.hist-item.is-confirming .hist-si').click();
  ok('al borrar, el foco pasa a la fila siguiente, no al principio del documento',
     doc.activeElement && doc.activeElement.classList.contains('hist-del'),
     doc.activeElement ? doc.activeElement.className : null);
  aplicar31({ peso: '80' }); submit();

  A.datos().perfiles.push({ id: 'p_otro', nombre: 'Otro', tipo: 'personal', creado: 1 });
  A.datos().historial.push({
    id: 'h_ajena', perfilId: 'p_otro', t: Date.now(), offsetMin: 0, motor: 1,
    entrada: { edad: 40, peso: 100, via: 'comida', condicion: 'insomnio',
               gravedad: 'moderada', objetivo: 'mantenimiento', interacciones: [] },
    salida: { dosisPorToma: 99, dosisDiaria: 99, tomas: 1, mgPorKg: 1, adiMg: 15,
              umbralInteraccionMg: 70, gotas: null, porciones: null, conc: {} }
  });
  window.cbdCalcular();
  ok('no muestra el historial de otro perfil', HL.querySelectorAll('.hist-item').length === 2,
     HL.querySelectorAll('.hist-item').length);
  ok('ni lo cuenta', flat('histEstado') === '2 cálculos');
  A.datos().historial = A.datos().historial.filter(e => e.perfilId !== 'p_otro');
  A.datos().perfiles = A.datos().perfiles.filter(p => p.id !== 'p_otro');

  console.log('\n[33] F06 · exportar el plan');
  const PE = q('planExport');
  ok('el bloque de exportación existe', !!PE);
  ok('vive dentro de los resultados, así que caduca con ellos',
     q('results').contains(PE));
  ok('y la copia imprimible queda fuera, oculta en pantalla',
     !!q('planImpreso') && !q('results').contains(q('planImpreso')));

  aplicar31({ edad: '34', peso: '70', via: 'sublingual', condicion: 'ansiedad',
              gravedad: 'moderada', objetivo: 'manana_noche', concentracion: '10%' });
  submit();

  const plan = q('planTexto').textContent;
  ok('el plan lleva su cabecera', /^PLAN ORIENTATIVO DE CBD\n/.test(plan), plan.slice(0, 40));
  ok('con la versión y la fecha completa', /v\d{6}-\d{4} · \d\d\/\d\d\/\d{4} · \d\d:\d\d/.test(plan));
  ok('los datos de partida', /34 años/.test(plan) && /70 kg/.test(plan) && /Ansiedad/.test(plan),
     plan.slice(0, 400));
  ok('la pauta completa', /17\.5 mg de CBD/.test(plan) && /Dosis diaria .* 35\.0 mg/.test(plan));
  ok('las dos tomas con su hora', /Mañana — 17\.5 mg/.test(plan) && /Noche — 17\.5 mg/.test(plan));
  ok('cómo medirlo en gotas', /3\.5 gotas por toma/.test(plan), plan);
  ok('las referencias honestas', /ADI de la FSA .* 10\.5 mg\/día/.test(plan) &&
     /no un límite terapéutico/.test(plan));
  ok('y el aviso de que no es una receta', /Esto no es una receta/.test(plan));
  ok('la hoja impresa lleva las mismas cifras, no una captura',
     /35\.0/.test(txt('planSalida')) && /17\.5 mg/.test(txt('planSalida')) &&
     /70 kg/.test(txt('planSalida')), txt('planSalida').slice(0, 200));
  ok('el cuerpo queda marcado para que la impresión muestre el plan y no la app',
     doc.body.classList.contains('con-plan'));
  const notaPantalla33 = flat('doseSchedule')
    .match(/Reparto en dos tomas.*?cobertura no es continua\./)[0];
  ok('la nota del horario no se escribe dos veces: es la misma que en pantalla',
     plan.replace(/\s+/g, ' ').indexOf(notaPantalla33) !== -1);

  aplicar31({ peso: '80' });
  submit();
  ok('el plan se rehace con el cálculo nuevo',
     /80 kg/.test(q('planTexto').textContent) && !/70 kg/.test(q('planTexto').textContent));

  aplicar31({ peso: '70' });
  submit();

  /* Copiar: se simula el portapapeles porque jsdom no lo trae. */
  let copiado = null;
  Object.defineProperty(window.navigator, 'clipboard', {
    value: { writeText: t => { copiado = t; return Promise.resolve(); } },
    configurable: true,
  });
  q('planCopiar').click();
  ok('copiar entrega exactamente el plan que se ve',
     copiado === q('planTexto').textContent, copiado ? copiado.slice(0, 30) : null);

  let impreso = 0;
  window.print = () => { impreso++; };
  q('planImprimir').click();
  ok('imprimir llama a la impresión del navegador', impreso === 1, impreso);

  /* Casos en los que el plan debe avisar. */
  aplicar31({ edad: '15', peso: '50', condicion: 'epilepsia', gravedad: 'severa' });
  submit();
  const planMenor = q('planTexto').textContent;
  ok('el plan avisa de la edad menor', /Menor de 18 años/.test(planMenor));
  ok('y de que se supera el umbral de interacciones',
     /supera el umbral de interacciones/.test(planMenor));
  ok('y de la epilepsia refractaria', /Epilepsia refractaria/.test(planMenor));

  aplicar31({ edad: '34', peso: '70', condicion: 'ansiedad', gravedad: 'moderada' });
  submit();

  /* La versión declarada debe coincidir con el nombre del fichero: si se copia
     el HTML a otra versión y no se sube la constante, esto falla. */
  /* Con nombre fijo no hay versión que comparar: se exige que la declarada
     tenga el formato correcto. Con nombre versionado, además, que coincida. */
  const enFichero = (path.basename(target).match(/v\d{6}-\d{4}/) || [])[0];
  ok(enFichero ? 'la versión del código coincide con el nombre del fichero'
               : 'declara una versión con el formato vYYMMDD-NNNN',
     enFichero ? window.cbdAppVersion === enFichero
               : /^v\d{6}-\d{4}$/.test(window.cbdAppVersion || ''),
     [window.cbdAppVersion, enFichero]);

  console.log('\n[34] Perfiles y modo mostrador');
  const perfSel = q('perfil');
  ok('la barra existe y muestra el perfil activo',
     !!perfSel && perfSel.options.length === 2 &&
     perfSel.options[0].textContent === 'Usuario 01' &&
     perfSel.options[1].value === 'p_mostrador',
     perfSel ? Array.from(perfSel.options).map(o => o.value + ':' + o.textContent) : null);
  const local = A.perfilActivo();
  const antesLocal = A.historialVisible().length;

  q('perfilNuevo').click();
  ok('«Nuevo» abre el editor', !q('perfilEditor').classList.contains('is-hidden'));
  q('perfilNombre').value = '  Ana   María ';
  q('perfilGuardar').click();
  ok('crear un perfil lo añade y lo activa',
     A.perfiles().length === 2 && A.perfilActivo() !== local);
  ok('el nombre se normaliza', A.perfiles()[1].nombre === 'Ana María', A.perfiles()[1].nombre);
  ok('el editor se cierra', q('perfilEditor').classList.contains('is-hidden'));
  ok('el historial del perfil nuevo arranca vacío',
     q('historial').classList.contains('is-hidden'));
  ok('y no se arrastran los resultados del anterior', q('results').style.display === 'none');

  aplicar31({ peso: '55' });
  submit();
  ok('el cálculo se registra en el perfil activo', A.historialVisible().length === 1);
  ok('y no en el otro',
     A.datos().historial.filter(e => e.perfilId === local).length === antesLocal);

  perfSel.value = local;
  perfSel.dispatchEvent(new window.Event('change', { bubbles: true }));
  ok('volver al perfil anterior recupera su historial',
     A.historialVisible().length === antesLocal && !q('historial').classList.contains('is-hidden'));

  const anaId = A.perfiles()[1].id;
  perfSel.value = anaId;
  perfSel.dispatchEvent(new window.Event('change', { bubbles: true }));
  q('perfilEditar').click();
  ok('«Editar» carga el nombre actual', q('perfilNombre').value === 'Ana María',
     q('perfilNombre').value);
  q('perfilNombre').value = 'Ana P.';
  q('perfilGuardar').click();
  ok('renombrar cambia el nombre sin perder el perfil',
     A.perfiles().length === 2 && A.perfiles().filter(p => p.id === anaId)[0].nombre === 'Ana P.');
  ok('y el historial de ese perfil sigue con su entrada', A.historialVisible().length === 1);

  q('perfilNuevo').click();
  q('perfilNombre').value = '   ';
  q('perfilGuardar').click();
  ok('no se crea un perfil sin nombre', A.perfiles().length === 2);
  ok('y se avisa en vez de fallar en silencio',
     !q('perfilError').classList.contains('is-hidden') &&
     /nombre/i.test(q('perfilError').textContent), q('perfilError').textContent);
  q('perfilCancelar').click();

  q('perfilEditar').click();
  ok('eliminar se ofrece cuando hay más de un perfil',
     !q('perfilBorrar').classList.contains('is-hidden'));
  q('perfilBorrar').click();
  ok('el primer clic solo pide confirmación',
     q('perfilBorrar').getAttribute('data-confirmando') === '1' && A.perfiles().length === 2);
  q('perfilBorrar').click();
  ok('el segundo borra el perfil', A.perfiles().length === 1);
  ok('y se lleva su historial por delante',
     A.datos().historial.filter(e => e.perfilId === anaId).length === 0);
  ok('el perfil activo pasa a ser el que queda', A.perfilActivo() === local);

  q('perfilEditar').click();
  ok('con un solo perfil no se ofrece eliminar',
     q('perfilBorrar').classList.contains('is-hidden'));
  q('perfilCancelar').click();

  const docAntes = LS.getItem('cbd:d');
  const elegirPerfil = valor => {
    perfSel.value = valor;
    perfSel.dispatchEvent(new window.Event('change', { bubbles: true }));
  };

  elegirPerfil(A.ID_MOSTRADOR);
  ok('el mostrador se elige en el mismo selector que los demás',
     perfSel.value === A.ID_MOSTRADOR && perfSel.disabled === false);
  ok('entrar en mostrador muestra el aviso',
     window.getComputedStyle(q('mostradorAviso')).display !== 'none');
  ok('el historial personal deja de verse', q('historial').classList.contains('is-hidden'));

  aplicar31({ peso: '60' });
  submit();
  ok('en mostrador el historial sí se ve durante la sesión',
     A.historialVisible().length === 1, A.historialVisible().length);
  ok('pero no se escribe ni un byte en el documento', LS.getItem('cbd:d') === docAntes);
  ok('en mostrador el plan sigue a la vista: se imprimió para el cliente',
     !q('planExport').classList.contains('is-hidden') &&
     window.getComputedStyle(q('planExport')).display !== 'none');
  ok('pero no se ofrece copiar ni descargar',
     window.getComputedStyle(q('planCopiar')).display === 'none' &&
     window.getComputedStyle(q('planDescargar')).display === 'none');
  ok('y la hoja de impresión sí se prepara', doc.body.classList.contains('con-plan'));
  ok('el texto del historial deja de prometer que se guarda',
     /no se guardan en ninguna parte/.test(flat('histAyuda')) &&
     /vive solo en esta pestaña/.test(flat('histNota')), flat('histNota'));

  q('mostradorCerrar').click();
  ok('la ✕ oculta el aviso',
     window.getComputedStyle(q('mostradorAviso')).display === 'none');
  ok('y el descarte se recuerda', LS.getItem('cbd:mostrador-aviso') === '1');

  elegirPerfil(local);
  ok('elegir otro perfil sale del mostrador', !A.esEfimero());
  ok('y devuelve el historial personal', A.historialVisible().length === antesLocal,
     A.historialVisible().length);
  ok('sin tocar el documento',
     JSON.parse(LS.getItem('cbd:d')).historial.length === antesLocal);
  ok('el aviso descartado no reaparece',
     window.getComputedStyle(q('mostradorAviso')).display === 'none');

  elegirPerfil(A.ID_MOSTRADOR);
  ok('al volver al mostrador el aviso sigue descartado',
     window.getComputedStyle(q('mostradorAviso')).display === 'none');
  elegirPerfil(local);

  console.log('\n[36] Ajustes: exportar, importar y borrar');
  const local36 = A.perfilActivo();
  const antes36 = A.datos().historial.length;

  q('ajustesToggle').click();
  ok('el engranaje abre los ajustes', q('ajustesModal').classList.contains('active'));
  ok('con el perfil activo y el espacio ocupado',
     /Perfil:/.test(txt('ajMeta')) && /(B|KB) en este navegador/.test(txt('ajMeta')),
     txt('ajMeta'));
  ok('y la versión del código', txt('ajVersion') === window.cbdAppVersion, txt('ajVersion'));
  ok('la copia de seguridad es un .json aceptado por el selector',
     /json/.test(q('ajArchivo').getAttribute('accept')));
  doc.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  ok('Escape lo cierra', !q('ajustesModal').classList.contains('active'));

  /* Descarga simulada: jsdom no implementa createObjectURL. */
  let nombreDescarga = null;
  window.URL.createObjectURL = function () { return 'blob:test'; };
  window.URL.revokeObjectURL = function () {};
  const clickNativo = window.HTMLAnchorElement.prototype.click;
  window.HTMLAnchorElement.prototype.click = function () { nombreDescarga = this.download; };

  q('ajExportar').click();
  ok('exportar descarga un .json fechado',
     /^cbd-datos-\d{8}\.json$/.test(String(nombreDescarga)), nombreDescarga);
  ok('y lo dice', /Copia descargada/.test(txt('ajMensaje')), txt('ajMensaje'));
  window.HTMLAnchorElement.prototype.click = clickNativo;

  const copia36 = JSON.stringify({
    app: 'calculadora-cbd', schema: 2, exportado: 1,
    datos: {
      app: 'calculadora-cbd', schema: 2, escrito: 1,
      perfiles: [{ id: 'p_copia', nombre: 'Copia', tipo: 'personal', creado: 1 }],
      perfilActivo: 'p_copia',
      historial: [{
        id: 'h_c1', perfilId: 'p_copia', t: 1764691200000, offsetMin: 0, motor: 1,
        entrada: { edad: 40, peso: 80, via: 'comida', condicion: 'dolor_cronico',
                   gravedad: 'moderada', objetivo: 'mantenimiento', interacciones: [] },
        salida: { dosisPorToma: 50, dosisDiaria: 100, tomas: 2, mgPorKg: 1, adiMg: 12,
                  umbralInteraccionMg: 80, gotas: null, porciones: null,
                  conc: { porcentaje: null, mgPorMl: null, mgPorPorcion: 20 } },
      }],
      diario: [],
    },
  });

  window.cbdAjustes.vistaPrevia(copia36);
  ok('la vista previa aparece antes de tocar nada',
     !q('ajPreview').classList.contains('is-hidden'));
  ok('y resume qué trae',
     /1 perfil/.test(txt('ajPreviewTexto')) && /1 cálculo/.test(txt('ajPreviewTexto')),
     txt('ajPreviewTexto'));
  ok('sin haber modificado los datos', A.perfiles().length === 1);

  q('ajCancelarImport').click();
  ok('cancelar esconde la vista previa', q('ajPreview').classList.contains('is-hidden'));

  window.cbdAjustes.vistaPrevia(copia36);
  q('ajFusionar').click();
  ok('fusionar añade el perfil de la copia', A.perfiles().length === 2);
  ok('y su cálculo', A.datos().historial.filter(e => e.perfilId === 'p_copia').length === 1);
  ok('sin perder lo que ya había',
     A.datos().historial.filter(e => e.perfilId === local36).length === antes36);
  ok('y lo dice', /fusionada/i.test(txt('ajMensaje')), txt('ajMensaje'));

  window.cbdAjustes.vistaPrevia(copia36);
  q('ajReemplazar').click();
  ok('reemplazar pide confirmación y no toca nada al primer clic',
     /Seguro/.test(q('ajReemplazar').textContent) && A.perfiles().length === 2);
  q('ajReemplazar').click();
  ok('el segundo clic sustituye todo',
     A.perfiles().length === 1 && A.perfiles()[0].id === 'p_copia');
  ok('y deja activo el perfil de la copia', A.perfilActivo() === 'p_copia');

  q('ajBorrarHistorial').click();
  ok('borrar el historial pide confirmación', A.historialVisible().length === 1);
  q('ajBorrarHistorial').click();
  ok('y lo borra', A.historialVisible().length === 0);
  ok('sin tocar el perfil', A.perfiles().length === 1 && A.perfiles()[0].id === 'p_copia');

  /* Comprobación de versiones: aquí solo el arranque; las respuestas se prueban
     al final, con `fetch` simulado y sin red. */
  window.fetch = () => new Promise(() => {});
  q('ajBuscar').click();
  ok('al pulsar, anuncia que está buscando en su propia sección',
     /Buscando la última versión/.test(txt('ajMensajeAct')), txt('ajMensajeAct'));
  ok('y no escribe en el aviso de la sección de datos',
     !/Buscando/.test(txt('ajMensaje')), txt('ajMensaje'));

  /* De dónde viene la copia: se decide con la URL, sin red. */
  ok('reconoce la copia oficial de GitHub Pages',
     window.cbdContexto({ protocol: 'https:', hostname: 'carlymx.github.io',
                          pathname: '/calculadora-cbd/' }) === 'oficial');
  ok('reconoce una copia local abierta con file://',
     window.cbdContexto({ protocol: 'file:', hostname: '', pathname: '/x/calculadora_cbd.html' }) === 'local');
  ok('y cualquier otro servidor cae en «otro»',
     window.cbdContexto({ protocol: 'https:', hostname: 'ejemplo.com', pathname: '/' }) === 'otro');
  ok('en este harness (localhost) se anuncia como otro sitio',
     /otro sitio/.test(txt('ajOrigen')), txt('ajOrigen'));
  ok('sin ofrecer descarga, que aquí no sirve',
     q('ajDescargar').classList.contains('is-hidden'));
  ok('pero con enlace al repositorio',
     q('ajRepo').getAttribute('href') === 'https://github.com/carlymx/calculadora-cbd');

  /* La ayuda termina con la atribución y el enlace al repositorio. */
  ok('la guía cierra con «Acerca de» y enlaza el repositorio',
     /Acerca de/.test(txt('helpModal')) &&
     !!doc.querySelector('#helpModal a[href="https://github.com/carlymx/calculadora-cbd"]'),
     txt('ayudaVersion'));
  ok('y muestra la versión en ese apartado',
     txt('ayudaVersion') === window.cbdAppVersion, txt('ayudaVersion'));
  const enlaceRepo = doc.querySelector('#helpModal a[href="https://github.com/carlymx/calculadora-cbd"]');
  ok('el enlace al repositorio se lee como la URL, para que no se pierda al imprimir',
     enlaceRepo && enlaceRepo.textContent === 'github.com/carlymx/calculadora-cbd',
     enlaceRepo && enlaceRepo.textContent);

  q('ajCopiarVersion').click();
  ok('copiar versión entrega la del código', copiado === window.cbdAppVersion, copiado);

  /* Una confirmación a medias no puede sobrevivir al cierre del panel. */
  q('ajBorrarTodo').click();
  ok('borrar todo queda armado al primer clic', q('ajBorrarTodo').getAttribute('data-confirmando') === '1');
  q('ajustesClose').click();
  q('ajustesToggle').click();
  ok('al reabrir, el borrado vuelve a pedir confirmación',
     q('ajBorrarTodo').getAttribute('data-confirmando') === null &&
     /Borrar todos los datos/.test(q('ajBorrarTodo').textContent),
     q('ajBorrarTodo').textContent);
  ok('y la vista previa de importación se descartó',
     q('ajPreview').classList.contains('is-hidden'));
  q('ajBorrarTodo').click();
  ok('borrar todo pide confirmación', A.perfiles()[0].id === 'p_copia');
  q('ajBorrarTodo').click();
  ok('y deja la aplicación como recién abierta',
     A.perfiles().length === 1 && A.perfiles()[0].nombre === 'Usuario 01' &&
     A.datos().historial.length === 0 && A.datos().schema === 3,
     [A.perfiles().length, A.perfiles()[0] && A.perfiles()[0].nombre, A.datos().historial.length]);
  ok('con el selector reconstruido',
     q('perfil').options[0].textContent === 'Usuario 01' && q('perfil').value === 'p_local',
     q('perfil').value);
  ok('y el historial oculto', q('historial').classList.contains('is-hidden'));

  /* Se deja el panel cerrado y el documento con un cálculo para el bloque 27. */
  doc.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  aplicar31(base31);
  submit();

  console.log('\n[37] Varias concentraciones a la vez');
  const filasConc = () => doc.querySelectorAll('#conversionDetails .medidas-tabla tbody tr');

  aplicar31({ concentracion: '5, 10, 20' });
  submit();
  ok('una fila por concentración', filasConc().length === 3, filasConc().length);
  ok('cada una con su porcentaje y su equivalencia',
     /5 % \(50 mg\/ml\)/.test(flatText(filasConc()[0])), flatText(filasConc()[0]));
  ok('y con sus gotas, distintas en cada una',
     /7\.0 gotas/.test(flatText(filasConc()[0])) &&
     /3\.5 gotas/.test(flatText(filasConc()[1])) &&
     /1\.8 gotas/.test(flatText(filasConc()[2])),
     flatText(filasConc()[2]));
  ok('la lista queda guardada en el perfil',
     A.perfiles().filter(p => p.id === A.perfilActivo())[0].concentraciones.join(',') === '5,10,20',
     A.perfiles().filter(p => p.id === A.perfilActivo())[0].concentraciones);
  ok('el plan las lista todas',
     (q('planTexto').textContent.match(/gotas por toma/g) || []).length === 3,
     q('planTexto').textContent.split('CÓMO MEDIRLO')[1]);

  aplicar31({ concentracion: '10, 10, 20' });
  submit();
  ok('no repite una concentración escrita dos veces', filasConc().length === 2, filasConc().length);

  q('ajustesToggle').click();
  ok('los ajustes muestran la lista del perfil activo', q('ajConc').value === '10, 20', q('ajConc').value);

  q('ajConc').value = '15';
  q('ajConcGuardar').click();
  ok('guardar desde ajustes cambia la lista y el campo',
     q('concentracion').value === '15' &&
     A.perfiles().filter(p => p.id === A.perfilActivo())[0].concentraciones.join(',') === '15',
     [q('concentracion').value, A.perfiles()[0].concentraciones]);
  ok('y lo confirma', /Guardado: 15/.test(txt('ajConcMsg')), txt('ajConcMsg'));

  q('ajConc').value = 'nada de nada';
  q('ajConcGuardar').click();
  ok('rechaza lo que no es una concentración',
     /no parece una concentración/.test(txt('ajConcMsg')) &&
     A.perfiles().filter(p => p.id === A.perfilActivo())[0].concentraciones.join(',') === '15',
     txt('ajConcMsg'));
  q('ajustesClose').click();

  const docAntes37 = LS.getItem('cbd:d');
  /* El mostrador recuerda su lista entre visitas; aquí se parte del valor por
     defecto para comprobar cuál es. */
  LS.removeItem('cbd:conc-mostrador');
  elegirPerfil(A.ID_MOSTRADOR);
  ok('el mostrador arranca con 5, 10 y 20', q('concentracion').value === '5, 10, 20',
     q('concentracion').value);
  submit();
  ok('y calcula las tres', filasConc().length === 3, filasConc().length);
  ok('sin escribir en el documento', LS.getItem('cbd:d') === docAntes37);

  elegirPerfil(local36);
  ok('al volver al perfil, recupera su lista', q('concentracion').value === '15',
     q('concentracion').value);
  submit();
  ok('y vuelve a calcular una sola fila', filasConc().length === 1, filasConc().length);

  console.log('\n[38] Objetivos con su reparto, sin selector aparte');
  ok('ya no hay un selector de tomas separado', !q('tomas'));

  const tarjetas = () => doc.querySelectorAll('#doseSchedule .dose-item').length;
  const opciones38 = Array.from(q('objetivo').options).map(o => o.textContent);

  ok('cuatro objetivos, cada uno con su número en la etiqueta',
     opciones38.length === 4 &&
     opciones38[0] === 'Mantenimiento diario (3 tomas)' &&
     opciones38[1] === 'Mañana y noche (2 tomas)' &&
     opciones38[2] === 'Enfoque diurno (2 tomas)' &&
     opciones38[3] === 'Descanso nocturno (1 toma)', opciones38);
  ok('mantenimiento es el de por defecto, con tres tomas',
     q('objetivo').options[0].defaultSelected === true);

  aplicar31({ concentracion: '10' });
  submit();
  ok('el de por defecto es mañana y noche: dos tomas', tarjetas() === 2);
  ok('y la nota lo dice', /Reparto en dos tomas: mañana y noche/.test(flat('doseSchedule')),
     flat('doseSchedule'));

  set('objetivo', 'mantenimiento');
  submit();
  ok('mantenimiento: tres tomas', tarjetas() === 3);
  ok('con la nota de tres',
     /Reparto en tres tomas: mañana, tarde y noche/.test(flat('doseSchedule')),
     flat('doseSchedule'));
  ok('y el total cuadra con las tomas', txt('doseTotal') === '35.1', txt('doseTotal'));

  set('objetivo', 'enfoque');
  submit();
  ok('enfoque: dos tomas de día', tarjetas() === 2);
  ok('con mañana y mediodía',
     /Reparto en dos tomas: mañana y mediodía/.test(flat('doseSchedule')),
     flat('doseSchedule'));
  ok('y sin la noche', !/Noche/.test(txt('doseSchedule')));

  set('objetivo', 'descanso');
  submit();
  ok('descanso: una sola toma', tarjetas() === 1);
  ok('por la noche y antes de acostarse',
     /Una sola toma: noche/.test(flat('doseSchedule')) && /acostarte/.test(flat('doseSchedule')));
  ok('el historial guarda qué objetivo se usó',
     A.historialVisible().slice(-1)[0].entrada.objetivo === 'descanso',
     A.historialVisible().slice(-1)[0].entrada.objetivo);

  console.log('\n[39] F07 + F09 · experiencia previa y plan de subida');
  aplicar31({ edad: '30', peso: '70', via: 'sublingual', condicion: 'ansiedad',
              gravedad: 'moderada', objetivo: 'manana_noche', concentracion: '10',
              experiencia: 'nunca' });
  submit();

  ok('la cabecera avisa de por dónde empezar',
     /empieza por 17\.5 mg\/día/.test(flat('doseSub')), flat('doseSub'));
  ok('y hay un bloque con el plan',
     /Días 1–7/.test(flat('titulacion')) && /17\.5 mg\/día/.test(flat('titulacion')),
     flat('titulacion'));
  ok('con el objetivo como segunda etapa',
     /Desde el día 8/.test(flat('titulacion')) && /35\.0 mg\/día/.test(flat('titulacion')));
  ok('y con la advertencia de subir despacio',
     /Sube solo si no tienes molestias/.test(flat('titulacion')));
  ok('la dosis objetivo no cambia por ser principiante', txt('doseTotal') === '35.0');

  set('experiencia', 'poco');
  submit();
  ok('con algo de experiencia empieza al 75 %',
     /empieza por 26\.3 mg\/día/.test(flat('doseSub')), flat('doseSub'));

  set('experiencia', 'habitual');
  submit();
  ok('con tolerancia no hay rampa',
     /Sin rampa/.test(flat('titulacion')) && !/Días 1–7/.test(flat('titulacion')),
     flat('titulacion'));
  ok('y la cabecera no menciona ningún inicio', !/empieza por/.test(flat('doseSub')));

  set('experiencia', 'nunca');
  submit();
  const plan39 = q('planTexto').textContent;
  ok('el plan exportado lleva la rampa con sus cifras',
     /Días 1–7: 17\.5 mg\/día/.test(plan39) && /Desde el día 8: 35\.0 mg\/día/.test(plan39),
     plan39.split('CÓMO EMPEZAR')[1]);
  ok('y el aviso de bajar si hay molestias',
     /vuelve a la dosis anterior/.test(plan39));

  const ultima39 = A.historialVisible().slice(-1)[0];
  ok('el historial guarda la experiencia y el punto de partida',
     ultima39.entrada.experiencia === 'nunca' && ultima39.salida.inicioDiaria === 17.5,
     [ultima39.entrada.experiencia, ultima39.salida.inicioDiaria]);

  set('objetivo', 'descanso');
  submit();
  ok('con una sola toma la rampa usa el total',
     /empieza por 17\.5 mg\/día/.test(flat('doseSub')) &&
     /17\.5 mg por toma/.test(flat('titulacion')), flat('titulacion'));

  set('experiencia', 'habitual');
  submit();

  console.log('\n[40] F11 · tipo de producto');
  aplicar31({ concentracion: '10', espectro: 'desconocido', objetivo: 'manana_noche' });
  submit();
  ok('sin datos, pide el certificado de análisis',
     /no sabes cuánto CBD ni cuánto THC/.test(flat('espectroInfo')), flat('espectroInfo'));
  const dosisBase40 = txt('doseTotal');

  set('espectro', 'aislado');
  submit();
  ok('aislado: sin THC, y no pagar por el séquito',
     /Aislado/.test(flat('espectroInfo')) && /efecto séquito/.test(flat('espectroInfo')),
     flat('espectroInfo'));

  set('espectro', 'amplio');
  submit();
  ok('amplio: avisa de que «sin THC» no siempre se verifica',
     /sin THC/.test(flat('espectroInfo')) && /no siempre se verifican/.test(flat('espectroInfo')),
     flat('espectroInfo'));

  set('espectro', 'completo');
  submit();
  ok('completo: aviso de THC y de controles',
     /lleva THC/.test(flat('espectroInfo')) && /positivo en controles/.test(flat('espectroInfo')),
     flat('espectroInfo'));
  ok('y usa el mismo componente de alerta que el resto',
     !!q('espectroInfo').querySelector('.alert.alert-warning'));
  ok('el espectro no cambia la dosis', txt('doseTotal') === dosisBase40,
     [txt('doseTotal'), dosisBase40]);

  const plan40 = q('planTexto').textContent;
  ok('el plan dice qué producto es',
     /Producto \.{3,} Espectro completo \(con THC\)/.test(plan40),
     plan40.split('DATOS DE PARTIDA')[1]);
  ok('y avisa del THC en los avisos', /contiene THC/.test(plan40.split('AVISOS')[1]));
  ok('el historial guarda el espectro',
     A.historialVisible().slice(-1)[0].entrada.espectro === 'completo',
     A.historialVisible().slice(-1)[0].entrada.espectro);

  console.log('\n[41] Reproducir un cálculo del historial');
  const cajaIA = q('iaGrid').querySelector('input[type="checkbox"]');

  aplicar31({ peso: '70', concentracion: '5, 10', objetivo: 'manana_noche',
              espectro: 'aislado', experiencia: 'nunca' });
  cajaIA.checked = false;
  cajaIA.dispatchEvent(new window.Event('change', { bubbles: true }));
  submit();

  /* La entrada recién creada es la última, no la primera que comparta espectro. */
  const guardada = A.historialVisible().slice(-1)[0];

  aplicar31({ peso: '90', concentracion: '10', objetivo: 'enfoque',
              espectro: 'completo', experiencia: 'habitual' });
  cajaIA.checked = true;
  cajaIA.dispatchEvent(new window.Event('change', { bubbles: true }));
  submit();

  const fila = q('histLista').querySelector('.hist-item[data-id="' + guardada.id + '"]');
  ok('cada fila trae su botón de reproducir', !!fila && !!fila.querySelector('.hist-rep'));
  ok('con etiqueta accesible, no un icono mudo',
     /Reproducir en la calculadora/.test(fila.querySelector('.hist-rep').getAttribute('aria-label')),
     fila.querySelector('.hist-rep').getAttribute('aria-label'));

  fila.querySelector('.hist-rep').click();

  ok('devuelve los datos al formulario',
     q('peso').value === '70' && q('objetivo').value === 'manana_noche' &&
     q('espectro').value === 'aislado' && q('experiencia').value === 'nunca',
     [q('peso').value, q('objetivo').value, q('espectro').value]);
  ok('y recalcula en el acto', txt('doseTotal') === '35.0', txt('doseTotal'));
  ok('recupera la lista de concentraciones tal como se escribió',
     q('concentracion').value === '5, 10', q('concentracion').value);
  ok('y desmarca la interacción que aquel cálculo no tenía', cajaIA.checked === false);

  /* Entrada anterior a v0036: «mantenimiento» significaba dos tomas. */
  A.datos().historial.push({
    id: 'h_vieja41', perfilId: A.perfilActivo(), t: Date.now() + 1000, offsetMin: 0, motor: 1,
    entrada: { edad: 30, peso: 60, via: 'sublingual', condicion: 'ansiedad',
               gravedad: 'moderada', objetivo: 'mantenimiento', interacciones: [] },
    salida: { dosisPorToma: 15, dosisDiaria: 30, tomas: 2, mgPorKg: 0.5, adiMg: 9,
              umbralInteraccionMg: 60,
              medidas: [{ texto: '10%', tipo: 'gotas', porToma: 3, totales: 6 }] }
  });
  window.cbdCalcular();

  const filaVieja = q('histLista').querySelector('.hist-item[data-id="h_vieja41"]');
  ok('la entrada antigua aparece en la lista', !!filaVieja);
  filaVieja.querySelector('.hist-rep').click();
  ok('y se reproduce con dos tomas, como se guardó',
     q('objetivo').value === 'manana_noche', q('objetivo').value);
  ok('con su peso y su concentración',
     q('peso').value === '60' && q('concentracion').value === '10%',
     [q('peso').value, q('concentracion').value]);
  A.datos().historial = A.datos().historial.filter(e => e.id !== 'h_vieja41');

  console.log('\n[42] Hoja impresa maquetada');
  aplicar31({ edad: '34', peso: '70', via: 'sublingual', condicion: 'ansiedad',
              gravedad: 'moderada', objetivo: 'manana_noche', concentracion: '5, 10',
              espectro: 'completo', experiencia: 'nunca' });
  submit();

  const doc42 = q('planSalida');
  const texto42 = flatText(doc42);

  ok('la hoja es un documento, no un bloque de texto',
     doc42.tagName === 'ARTICLE' && !doc42.querySelector('pre'));
  ok('oculta en pantalla y lista para el papel',
     window.getComputedStyle(q('planImpreso')).display === 'none');
  ok('con cabecera de marca, fecha y versión',
     /Calculadora de CBD/.test(texto42) && texto42.indexOf(window.cbdAppVersion) !== -1,
     texto42.slice(0, 80));
  ok('la cifra principal, grande, con su unidad',
     /35\.0/.test(doc42.querySelector('.doc-num').textContent) &&
     /mg de CBD al día/.test(doc42.querySelector('.doc-unit').textContent));
  ok('las tomas como tarjetas', doc42.querySelectorAll('.doc-toma').length === 2);
  ok('el plan de subida con sus dos pasos', doc42.querySelectorAll('.doc-paso').length === 2);
  ok('la tabla de concentraciones con sus filas',
     doc42.querySelectorAll('table')[0].querySelectorAll('tbody tr').length === 2);
  ok('los datos de partida incluyen el producto',
     /Espectro completo \(con THC\)/.test(texto42));
  ok('los avisos incluyen el THC', /contiene THC/.test(texto42));
  ok('y el pie cita las fuentes', /FSA 2023/.test(texto42));

  /* La hoja de impresión no se puede medir en jsdom, pero su CSS sí se puede leer. */
  const css42 = Array.from(doc.querySelectorAll('style')).map(n => n.textContent).join('\n');
  const print42 = css42.split('@media print')[1] || '';
  ok('la impresión oculta la barra de perfiles y el aviso del mostrador',
     /#perfilBarra/.test(print42), print42.slice(0, 200));
  ok('la hoja lleva su relleno de márgenes',
     /#planImpreso\s*\{[^}]*padding:\s*14mm 12mm 9mm/.test(print42));
  ok('y no depende de una regla de página, que el diálogo puede anular',
     !/@page\s*\{/.test(css42));

  /* En mostrador la hoja también se genera: es el documento del cliente. */
  elegirPerfil(A.ID_MOSTRADOR);
  submit();
  ok('en mostrador la hoja sigue generándose',
     /mg de CBD al día/.test(flatText(q('planSalida'))));
  ok('y el botón de imprimir sigue visible',
     window.getComputedStyle(q('planImprimir')).display !== 'none');
  elegirPerfil(local36);

  console.log('\n[43] Cliente en mostrador y notas de principiante');
  ok('el campo de cliente está oculto en un perfil personal',
     window.getComputedStyle(q('clienteCampo')).display === 'none');

  elegirPerfil(A.ID_MOSTRADOR);
  ok('y aparece en mostrador',
     window.getComputedStyle(q('clienteCampo')).display !== 'none');

  aplicar31({ experiencia: 'nunca', concentracion: '10' });
  set('cliente', '  Marta  ');
  submit();

  const ultima43 = A.historialVisible().slice(-1)[0];
  ok('el nombre se guarda sin espacios de más', ultima43.entrada.cliente === 'Marta',
     ultima43.entrada.cliente);
  ok('y sale en la fila del historial',
     /Marta/.test(flatText(q('histLista').querySelector('.hist-item'))),
     flatText(q('histLista').querySelector('.hist-item')).slice(0, 60));
  ok('y en la hoja impresa, bajo la dosis', /Para: Marta/.test(flatText(q('planSalida'))));
  ok('y en el plan de texto', /Cliente \.{3,} Marta/.test(q('planTexto').textContent),
     q('planTexto').textContent.split('DATOS DE PARTIDA')[1]);

  ok('la hoja lleva notas y precauciones',
     /Notas y precauciones/.test(flatText(q('planSalida'))));
  ok('con alergias y niños',
     /alérgeno frecuente/.test(flatText(q('planSalida'))) &&
     /alcance de los niños/.test(flatText(q('planSalida'))));
  ok('con un aviso legal sin promesas',
     /no es una receta ni publicidad/.test(flatText(q('planSalida'))));
  ok('y sin enumerar beneficios', !/benefici/i.test(flatText(q('planSalida'))));

  set('experiencia', 'habitual');
  submit();
  ok('las notas siguen ahí con experiencia: no estorban',
     /Notas y precauciones/.test(flatText(q('planSalida'))) &&
     /alérgeno frecuente/.test(flatText(q('planSalida'))));

  elegirPerfil(local36);
  ok('al volver a un perfil personal el nombre se limpia', q('cliente').value === '');
  ok('y el campo desaparece', window.getComputedStyle(q('clienteCampo')).display === 'none');

  set('cliente', 'Fantasma');
  submit();
  ok('fuera de mostrador no se recoge el nombre, aunque el campo tenga algo',
     A.historialVisible().slice(-1)[0].entrada.cliente === '',
     A.historialVisible().slice(-1)[0].entrada.cliente);

  console.log('\n[44] Hoja informativa opcional');
  ok('la casilla existe y arranca desmarcada',
     !!q('planIncluirGuia') && q('planIncluirGuia').checked === false);

  aplicar31({ concentracion: '10', experiencia: 'habitual' });
  submit();
  ok('sin marcar, la hoja no lleva guía',
     q('planSalida').querySelectorAll('.doc-guia').length === 0);

  q('planIncluirGuia').checked = true;
  q('planIncluirGuia').dispatchEvent(new window.Event('change', { bubbles: true }));

  const guia44 = q('planSalida').querySelector('.doc-guia');
  ok('al marcarla aparece la hoja informativa', !!guia44);
  ok('con su título', /Sobre el CBD/.test(txt('planSalida')) && !!guia44.querySelector('.doc-guia-title'));
  ok('y las nueve secciones de la ayuda', guia44.querySelectorAll('h3').length === 9,
     guia44.querySelectorAll('h3').length);
  ok('es la misma guía, no un resumen aparte',
     /¿Qué es el CBD\?/.test(flatText(guia44)) && /Interacciones medicamentosas/.test(flatText(guia44)));
  ok('y va agrupada por secciones, para que ninguna página empiece pegada',
     guia44.querySelectorAll('.doc-cap').length === 9,
     guia44.querySelectorAll('.doc-cap').length);
  ok('el glosario va en una línea por término',
     guia44.querySelectorAll('.doc-def').length > 0 && !guia44.querySelector('dl.glosario'),
     guia44.querySelectorAll('.doc-def').length);
  ok('con el término en negrita y dos puntos',
     /^[A-ZÁÉÍÓÚ][^:]+: ./.test(guia44.querySelector('.doc-def').textContent),
     guia44.querySelector('.doc-def').textContent.slice(0, 50));
  ok('y no contamina el texto que se copia',
     !/Sobre el CBD/.test(q('planTexto').textContent));

  submit();
  ok('sigue puesta al recalcular',
     q('planSalida').querySelectorAll('.doc-guia').length === 1);

  q('planIncluirGuia').checked = false;
  q('planIncluirGuia').dispatchEvent(new window.Event('change', { bubbles: true }));
  ok('al desmarcarla desaparece',
     q('planSalida').querySelectorAll('.doc-guia').length === 0);

  console.log('\n[27] Persistencia entre visitas');
    const dom2 = new JSDOM(html, {
      runScripts: 'dangerously', url: 'http://localhost/', pretendToBeVisual: true,
      beforeParse(w) {
        w.localStorage.setItem('cbd-aviso', '1');
        w.localStorage.setItem('cbd:d', JSON.stringify({
          app: 'calculadora-cbd', schema: 1, escrito: 1764691200000,
          perfiles: [{ id: 'p_local', nombre: 'Yo', tipo: 'personal', creado: 1 }],
          perfilActivo: 'p_local',
          historial: [{
            id: 'h_previa', perfilId: 'p_local', t: 1764691200000, offsetMin: 60, motor: 1,
            entrada: { edad: 30, peso: 70, via: 'sublingual', condicion: 'ansiedad',
                       gravedad: 'moderada', objetivo: 'mantenimiento', interacciones: [] },
            salida: { dosisPorToma: 17.5, dosisDiaria: 35, tomas: 2, mgPorKg: 0.5,
                      adiMg: 10.5, umbralInteraccionMg: 70, gotas: 3.5,
                      porciones: null, conc: { porcentaje: 10, mgPorMl: 100, mgPorPorcion: null } },
          }],
          diario: [],
        }));
      },
    });
    dom2.window.addEventListener('load', () => setTimeout(() => {
      const d2 = dom2.window.document;
      ok('al volver, el aviso no aparece',
         d2.getElementById('legalBanner').classList.contains('is-hidden'));
      ok('la casilla viene marcada de la vez anterior',
         d2.getElementById('aceptoCondiciones').checked === true);
      ok('no se vuelve a pedir la lectura',
         d2.getElementById('consentLabel').hidden === false && d2.getElementById('consentGate').hidden === true);
      ok('y el botón está habilitado', d2.getElementById('helpFooterClose').disabled === false);
      ok('el resto de la app funciona', d2.getElementById('objetivo') !== null);

      const h2 = d2.getElementById('historial');
      ok('el historial guardado sigue ahí tras recargar',
         h2 && !h2.classList.contains('is-hidden'));
      const fila2 = d2.querySelector('#histLista .hist-item');
      ok('con su cifra y su contexto',
         fila2 && /17\.5 mg por toma/.test(fila2.textContent) && /70 kg/.test(fila2.textContent),
         fila2 ? fila2.textContent.replace(/\s+/g, ' ').trim() : null);
      ok('y con la hora en que se hizo, no la de ahora',
         fila2 && /\d\d\/\d\d · \d\d:\d\d/.test(fila2.querySelector('.hist-cuando').textContent),
         fila2 ? fila2.querySelector('.hist-cuando').textContent : null);

      console.log('\n[35] Arrancar ya en modo mostrador');
      const dom3 = new JSDOM(html, {
        runScripts: 'dangerously', url: 'http://localhost/', pretendToBeVisual: true,
        beforeParse(w) {
          w.localStorage.setItem('cbd-aviso', '1');
          w.localStorage.setItem('cbd:modo', 'mostrador');
          w.localStorage.setItem('cbd:d', JSON.stringify({
            app: 'calculadora-cbd', schema: 1, escrito: 1,
            perfiles: [{ id: 'p_local', nombre: 'Yo', tipo: 'personal', creado: 1 }],
            perfilActivo: 'p_local',
            historial: [{
              id: 'h_previa', perfilId: 'p_local', t: 1764691200000, offsetMin: 60, motor: 1,
              entrada: { edad: 30, peso: 70, via: 'sublingual', condicion: 'ansiedad',
                         gravedad: 'moderada', objetivo: 'mantenimiento', interacciones: [] },
              salida: { dosisPorToma: 17.5, dosisDiaria: 35, tomas: 2, mgPorKg: 0.5,
                        adiMg: 10.5, umbralInteraccionMg: 70, gotas: 3.5,
                        porciones: null, conc: { porcentaje: 10, mgPorMl: 100, mgPorPorcion: null } },
            }],
            diario: [],
          }));
        },
      });
      dom3.window.addEventListener('load', () => setTimeout(() => {
        const d3 = dom3.window.document;
        const w3 = dom3.window;
        ok('el modo mostrador sigue activo tras recargar',
           w3.getComputedStyle(d3.getElementById('mostradorAviso')).display !== 'none');
        ok('sin mostrar el historial guardado',
           d3.getElementById('historial').classList.contains('is-hidden'),
           d3.getElementById('historial').className);
        ok('con el mostrador seleccionado en el selector',
           d3.getElementById('perfil').value === 'p_mostrador',
           d3.getElementById('perfil').value);
        ok('y sin haber borrado los datos personales',
           JSON.parse(w3.localStorage.getItem('cbd:d')).historial.length === 1);
        ok('el perfil «Yo» antiguo se migró a un nombre genérico',
           d3.getElementById('perfil').options[0].textContent === 'Usuario 01',
           d3.getElementById('perfil').options[0].textContent);
        ok('y el documento se guardó ya en el esquema actual',
           JSON.parse(w3.localStorage.getItem('cbd:d')).schema === 3);

        /* Comprobación de versiones con `fetch` simulado: tres respuestas. */
        const mensajeAjustes = () => d3.getElementById('ajMensajeAct').textContent;
        const simularVersion = (html, siguiente) => {
          w3.fetch = () => Promise.resolve({ ok: true, text: () => Promise.resolve(html) });
          d3.getElementById('ajBuscar').click();
          setTimeout(siguiente, 20);
        };

        simularVersion("var APP_VERSION = 'v999999-9999';", () => {
          ok('una versión publicada más nueva se anuncia',
             /v999999-9999/.test(mensajeAjustes()), mensajeAjustes());
          simularVersion("var APP_VERSION = '" + w3.cbdAppVersion + "';", () => {
            ok('la misma versión se reconoce como la última',
               /última versión/.test(mensajeAjustes()), mensajeAjustes());
            w3.fetch = () => Promise.reject(new Error('sin red'));
            d3.getElementById('ajBuscar').click();
            setTimeout(() => {
              ok('sin red lo dice y no finge',
                 /No se pudo comprobar/.test(mensajeAjustes()), mensajeAjustes());

              console.log('\n──────────────────────────────');
              console.log(`  ${pass} OK · ${fail} FALLOS`);
              process.exit(fail === 0 ? 0 : 1);
            }, 20);
          });
        });
      }, 60));
    }, 60));
  }, 60));
}, 60));
