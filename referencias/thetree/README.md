# The Tree CBD — referencia de ingeniería inversa

**Objeto:** <https://thetreecbd.com/es/calculadora-dosis-cbd>
**Fecha de captura y análisis:** 2026-12-03
**Validación:** 500 respuestas reales del servidor + 500 del modelo = **1000/1000**.

> Aviso: documentación técnica y comparativa. No es consejo médico.

---

## Qué hay aquí

| Archivo | Contenido |
|---|---|
| `ANALISIS.md` | Arquitectura, flujo, endpoint, fórmula, variables, anomalías y comparación. |
| `FUNCIONES-REVERSO.md` | Especificación formal: firmas, dominio, pseudocódigo y referencia en JS/PHP/Python. |
| `VALIDACION-1000.md` | Informe de las 1000 combinaciones (500 reales + 500 del modelo). |
| `TABLA-combinaciones.md` | 81 combinaciones de peso × nivel × concentración (personas y mascotas). |
| `FUENTES.md` | De dónde salen (o no) los valores: FDA, Epidiolex, calculadoras comerciales, referencias veterinarias. |
| `calculadora-replica.html` | Réplica funcional offline, con un aviso en la propia página. Ábrela con doble clic; expone `window.CalculadoraTheTree`. |
| `child-scripts.js` | **Local, no publicado.** Bundle del tema hijo con el módulo de la calculadora. |
| `datos/casos-1000.csv` | Los 1000 casos únicos generados (semilla fija). |
| `datos/resultados-servidor.csv` | **Local, no publicado.** Las 500 respuestas reales del servidor. |
| `datos/validacion-1000.csv` | **Local, no publicado.** Resultado fila a fila: original vs réplica. |
| `datos/tabla-combinaciones.csv` | La tabla de combinaciones en CSV. |
| `reverse/generar_casos_1000.py` | Genera los 1000 casos. |
| `reverse/probe_1000.py` | Sondea 500 casos reales con 14 hilos, reintentos y cortacircuitos. |
| `reverse/evaluar_1000.js` | Ejecuta la réplica en jsdom y regenera el informe. |

**Qué se publica.** Solo lo que escribimos: los `.md` y los guiones de `reverse/`. El bundle
ajeno y las respuestas crudas del servidor se quedan en local (ver `../.gitignore`): sirven para
repetir la comparación, no para redistribuirlos.

No se incluyen la instantánea completa del HTML (`pagina-es.html`, 455 KB), el JS del
plugin `scripts.js` ni los sondeos históricos (`probe.py`, `probe_animal.py`,
`probe_bordes.py`, `probe_paralelo.py`, `verificar_modelo.py`, `generar_tabla.py`).
Se han omitido para mantener la carpeta ligera; el pipeline de 1000 casos es el que
reproduce la validación final. `ANALISIS.md` deja constancia de ello.

---

## La fórmula en una línea

```text
bloques = floor(peso / 10)
mg/día  = bloques × (5 / 9 / 13)        // leve / medio / grave
gotas   = floor(mg/día / 2,5 | 5 | 10)  // 5 % | 10 % | 20 %
```

- Equivale a **0,5 / 0,9 / 1,3 mg/kg/día**, pero solo en múltiplos de 10 kg.
- El peso se **trunca a la decena inferior**: 19 kg usa la dosis de 10 kg; 9 kg → 0 gotas.
- Mascotas: misma pauta convertida a **4,5 mg por pulverización** al 3 %, mínimo 1.
- El embarazo solo se bloquea en el cliente; el servidor lo ignora.

---

## Reproducir

Desde esta carpeta (`thetree/`):

```bash
# 1) Generar los 1000 casos
python3 reverse/generar_casos_1000.py

# 2) Sondear las 500 reales (14 hilos; cada envío dispara un correo y tarda ~15-30 s)
python3 reverse/probe_1000.py

# 3) Evaluar la réplica y regenerar el informe
npm install jsdom          # una vez
node reverse/evaluar_1000.js
```

El paso 3 necesita `jsdom`. El paso 2 necesita red y debe hacerse con cuidado: el
endpoint original envía un correo por petición.

Para verificar sin red, usa los CSV incluidos y ejecuta el evaluador; no hace falta
volver a sondear el servidor.

---

## Cómo se verificó

- 160 registros iniciales de sondeo real; 141 casos válidos y comparables.
- Modelo contra esas muestras: **141/141**.
- Validación ampliada: **500/500** combinaciones nuevas contra el servidor.
- Total con las 500 del modelo: **1000/1000**.
- Casos extra: decimales (70,5 → 70), 0 kg, 500-1000 kg, bordes de banda
  (9/10/11, 19/20/21, 99/100/101, 199/200/201, 499/500/501, 999/1000) y mascotas.

Detalle en `VALIDACION-1000.md`.

---

## Documentos relacionados

- `../GUIA-CBD-2026.md` — contexto científico, legal y de seguridad.
- `../CALCULADORAS-CBD-REFERENCIA.md` — comparación con otras cinco calculadoras.
- `../evidencias-calculadoras/` — JS capturado de Eurogrow, myCBD y Arkano (local).

**Fecha y vigencia:** la calculadora original es server-side y puede cambiar sin aviso.
Si se vuelve a comparar, hay que repetir el sondeo y actualizar `datos/` y
`TABLA-combinaciones.md`.
