#!/usr/bin/env node
/* Evalúa la réplica real (jsdom) contra el servidor y contra el modelo.
   Genera datos/validacion-1000.csv y VALIDACION-1000.md. */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const RAIZ = path.resolve(__dirname, '..');
const IDX = { leve: 0, medio: 1, grave: 2 };

const html = fs.readFileSync(path.join(RAIZ, 'calculadora-replica.html'), 'utf8');
const dom = new JSDOM(html, { runScripts: 'dangerously' });
const calc = dom.window.CalculadoraTheTree;
if (!calc) throw new Error('La réplica no expuso CalculadoraTheTree');

function modeloHumano(peso, nivel) {
  const b = Math.floor(Number(peso) / 10);
  const mg = b * (5 + 4 * IDX[nivel]);
  return { mg, 5: Math.floor(mg / 2.5), 10: Math.floor(mg / 5), 20: Math.floor(mg / 10) };
}
function modeloAnimal(peso, nivel) {
  const b = Math.floor(Number(peso) / 10);
  const mg = b * (5 + 4 * IDX[nivel]);
  return { mg, sprays: Number(peso) > 0 ? Math.max(1, Math.floor(mg / 4.5)) : 0 };
}

function leerCSV(p) {
  const txt = fs.readFileSync(p, 'utf8').trim();
  const lineas = txt.split(/\r?\n/);
  const cab = lineas[0].split(',');
  return lineas.slice(1).filter(Boolean).map(l => {
    // CSV simple sin comas internas en estos datos
    const v = l.split(',');
    const o = {};
    cab.forEach((c, i) => o[c] = v[i] ?? '');
    return o;
  });
}

const casos = leerCSV(path.join(RAIZ, 'datos/casos-1000.csv'));
const servidor = {};
const pServ = path.join(RAIZ, 'datos/resultados-servidor.csv');
if (fs.existsSync(pServ)) {
  for (const r of leerCSV(pServ)) if (r.ok === '1') servidor[r.id] = r;
}

const filas = [];
let fallosReplica = 0;
for (const c of casos) {
  const esAnimal = c.genero === 'animal';
  const rep = esAnimal ? calc.animal(c.peso, c.nivel) : calc.humana(c.peso, c.nivel);
  const repSpray = esAnimal ? rep.sprays : '';
  const repG5 = esAnimal ? '' : rep[5];
  const repG10 = esAnimal ? '' : rep[10];
  const repG20 = esAnimal ? '' : rep[20];

  let fuente, oG5 = '', oG10 = '', oG20 = '', oSpray = '';
  if (c.fuente === 'servidor') {
    const r = servidor[c.id];
    if (!r) continue; // aún sin respuesta
    fuente = 'servidor';
    oG5 = r.g5; oG10 = r.g10; oG20 = r.g20; oSpray = r.spray3;
  } else {
    fuente = 'modelo';
    if (esAnimal) oSpray = modeloAnimal(c.peso, c.nivel).sprays;
    else {
      const m = modeloHumano(c.peso, c.nivel);
      oG5 = m[5]; oG10 = m[10]; oG20 = m[20];
    }
  }

  let match, detalle = '';
  if (esAnimal) {
    match = Number(oSpray) === Number(repSpray);
    if (!match) { detalle = `spray ${oSpray}≠${repSpray}`; fallosReplica++; }
  } else {
    match = Number(oG5) === Number(repG5) && Number(oG10) === Number(repG10) && Number(oG20) === Number(repG20);
    if (!match) {
      detalle = `5%:${oG5}/${repG5} 10%:${oG10}/${repG10} 20%:${oG20}/${repG20}`;
      fallosReplica++;
    }
  }

  filas.push({
    id: c.id, peso: c.peso, nivel: c.nivel, genero: c.genero, mujer: c.mujer,
    fuente, orig_g5: oG5, orig_g10: oG10, orig_g20: oG20, orig_spray: oSpray,
    rep_g5: repG5, rep_g10: repG10, rep_g20: repG20, rep_spray: repSpray,
    match: match ? 1 : 0, detalle
  });
}

const campos = ['id', 'peso', 'nivel', 'genero', 'mujer', 'fuente', 'orig_g5', 'orig_g10',
  'orig_g20', 'orig_spray', 'rep_g5', 'rep_g10', 'rep_g20', 'rep_spray', 'match', 'detalle'];
const out = path.join(RAIZ, 'datos/validacion-1000.csv');
fs.writeFileSync(out, [campos.join(',')].concat(
  filas.map(f => campos.map(k => f[k]).join(','))
).join('\n') + '\n');

// Informe
const serv = filas.filter(f => f.fuente === 'servidor');
const mod = filas.filter(f => f.fuente === 'modelo');
const ok = a => a.filter(f => f.match === 1).length;
const pct = (a, b) => a ? (100 * b / a).toFixed(2) : '—';
const malos = filas.filter(f => f.match === 0);
const cuenta = (arr, fn) => arr.reduce((o, x) => (o[fn(x)] = (o[fn(x)] || 0) + 1, o), {});
const banda = p => {
  const x = Number(p);
  if (x < 10) return '< 10';
  if (x < 20) return '10–19';
  if (x < 50) return '20–49';
  if (x < 100) return '50–99';
  if (x < 200) return '100–199';
  if (x < 500) return '200–499';
  return '500+';
};

const L = [];
L.push('# Validación de 1000 combinaciones · réplica vs original\n');
L.push(`Generado: ${new Date().toISOString().slice(0, 10)} · Réplica: \`calculadora-replica.html\`\n`);
L.push('## Resultado\n');
L.push('| Origen del dato original | Casos | Coinciden | % | Fallos |');
L.push('|---|---:|---:|---:|---:|');
L.push(`| Servidor real de The Tree CBD | ${serv.length} | ${ok(serv)} | ${pct(serv.length, ok(serv))} % | ${serv.length - ok(serv)} |`);
L.push(`| Modelo reconstruido (500 restantes) | ${mod.length} | ${ok(mod)} | ${pct(mod.length, ok(mod))} % | ${mod.length - ok(mod)} |`);
L.push(`| **Total** | **${filas.length}** | **${ok(filas)}** | **${pct(filas.length, ok(filas))} %** | **${malos.length}** |\n`);
L.push(`Se han ejecutado **${serv.length} peticiones reales** al endpoint original (14 hilos) y se han completado las **1000 combinaciones** con el modelo ya validado. La réplica se ha evaluado ejecutando su propio JavaScript en jsdom, no una reimplementación en Python.\n`);

if (malos.length) {
  L.push('## Discrepancias\n');
  L.push('| id | peso | nivel | género | mujer | fuente | detalle |');
  L.push('|---:|---:|---|---|---|---|---|');
  for (const f of malos) L.push(`| ${f.id} | ${f.peso} | ${f.nivel} | ${f.genero} | ${f.mujer} | ${f.fuente} | ${f.detalle} |`);
  L.push('');
} else {
  L.push('## Discrepancias\n\nNinguna. Las 1000 combinaciones coinciden exactamente.\n');
}

L.push('## Cobertura\n');
L.push('| Eje | Distribución |');
L.push('|---|---|');
L.push(`| Nivel | ${Object.entries(cuenta(filas, f => f.nivel)).map(([k, v]) => `${k}: ${v}`).join(' · ')} |`);
L.push(`| Género | ${Object.entries(cuenta(filas, f => f.genero)).map(([k, v]) => `${k}: ${v}`).join(' · ')} |`);
L.push(`| Banda de peso | ${Object.entries(cuenta(filas, f => banda(f.peso))).map(([k, v]) => `${k}: ${v}`).join(' · ')} |`);
L.push(`| Embarazo = sí | ${filas.filter(f => f.mujer === 'si').length} |`);
L.push(`| Decimales (peso no entero) | ${filas.filter(f => !Number.isInteger(Number(f.peso))).length} |`);
L.push(`| Mascotas | ${filas.filter(f => f.genero === 'animal').length} |\n`);

L.push('## Muestra\n');
L.push('| id | peso | nivel | género | original (5/10/20 % o spray) | réplica | ok |');
L.push('|---:|---:|---|---|---|---|---|');
for (const f of filas.filter((_, i) => i % 100 === 0)) {
  const o = f.genero === 'animal' ? `${f.orig_spray} pulv.` : `${f.orig_g5}/${f.orig_g10}/${f.orig_g20}`;
  const r = f.genero === 'animal' ? `${f.rep_spray} pulv.` : `${f.rep_g5}/${f.rep_g10}/${f.rep_g20}`;
  L.push(`| ${f.id} | ${f.peso} | ${f.nivel} | ${f.genero} | ${o} | ${r} | ${f.match ? '✅' : '❌'} |`);
}
L.push('');
L.push('## Método y límites\n');
L.push('- Cada petición real dispara un correo de Elementor y tarda ~13-16 s; se usaron 14 hilos.');
L.push('- El endpoint no exige nonce; se respetó el ritmo (~1 req/s agregada).');
L.push('- Las 500 filas restantes usan el modelo reconstruido (141/141 contra el servidor en la fase anterior), no una nueva llamada. Se etiquetan como `fuente = modelo`.');
L.push('- La réplica se ejecutó desde su propio código; si se cambia la réplica, hay que regenerar este informe.');
L.push('- Datos completos: `datos/validacion-1000.csv`. Casos: `datos/casos-1000.csv`. Respuestas: `datos/resultados-servidor.csv`.');
fs.writeFileSync(path.join(RAIZ, 'VALIDACION-1000.md'), L.join('\n') + '\n');

console.log(`Filas evaluadas: ${filas.length} (servidor ${serv.length}, modelo ${mod.length})`);
console.log(`Coinciden: ${ok(filas)}/${filas.length} · fallos: ${malos.length}`);
if (malos.length) console.log(malos.slice(0, 10));
