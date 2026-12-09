# Referencias — CBD y calculadoras de dosis

**Fecha de cierre:** 2026-12-04
**Contenido:** selección de la documentación e ingeniería inversa producidas para el
proyecto de la calculadora de CBD. Pensada para llevarse a un repositorio nuevo sin
arrastrar el proyecto principal ni material de trabajo intermedio.

> Aviso: esta carpeta es documentación técnica y divulgativa. **No es consejo médico ni
> jurídico.** Las leyes y la evidencia cambian; comprueba siempre la norma vigente.

---

## Mapa

| Ruta | Qué es | Para qué sirve |
|---|---|---|
| `GUIA-CBD-2026.md` | Guía completa: qué es el CBD, evidencia, dosis, seguridad, calidad, legislación ES/UE/EE. UU./Reino Unido, reguladores, mitos y FAQ. | Contexto científico y legal; base para los textos de la app. |
| `CALCULADORAS-CBD-REFERENCIA.md` | Comparación de seis calculadoras (The Tree, Eurogrow, Arkano, myCBD, Cibdol, Naturecan), con fórmulas y un caso worked. | Saber qué hacen otros y qué no copiar. |
| `thetree/` | Núcleo de la ingeniería inversa de The Tree CBD: análisis, funciones, validación 1000/1000, réplica offline, datos y scripts. | La referencia más sólida para contrastar nuestra lógica. |
| `proyecto/` | Documentos de producto movidos desde `docs/`: investigación de pautas, diseño de datos, revisión y prueba manual. | Conservar el contexto de la app; no es documentación de CBD. |
| `evidencias-calculadoras/` | JS capturado de Eurogrow, myCBD y Arkano, con hashes. | Auditar las fórmulas de la comparativa. |

### Dentro de `thetree/`

- `README.md` — índice y puesta en marcha.
- `ANALISIS.md` — arquitectura, endpoint, fórmula, variables y anomalías.
- `FUNCIONES-REVERSO.md` — especificación formal y referencia en JS/PHP/Python.
- `VALIDACION-1000.md` — 500 respuestas reales + 500 del modelo = 1000/1000.
- `TABLA-combinaciones.md` — 81 combinaciones para personas y mascotas.
- `FUENTES.md` — origen (o ausencia de origen) de los valores.
- `calculadora-replica.html` — réplica funcional; se abre con doble clic.
- `child-scripts.js` — bundle del tema hijo con el módulo de la calculadora.
- `datos/` — casos, respuestas del servidor y validación fila a fila.
- `reverse/` — pipeline reproducible de 1000 casos.

---

## Qué se ha incluido y qué no

**Incluido:**

- Los dos informes de síntesis.
- El análisis de The Tree que sostiene la comparación.
- La réplica funcional y los datos que permiten verificarla sin red.
- El pipeline mínimo para regenerar los 1000 casos y el informe.
- Las evidencias JS de las otras calculadoras.
- Los documentos de producto movidos desde `docs/` a `proyecto/`.

**Excluido a propósito:**

- La instantánea completa del HTML original (`pagina-es.html`, 455 KB): se puede volver
  a descargar y no hace falta para usar la réplica.
- El JS del plugin `scripts.js` de The Tree: no interviene en el cálculo.
- Los sondeos históricos (`probe.py`, `probe_animal.py`, `probe_bordes.py`,
  `probe_paralelo.py`, `verificar_modelo.py`, `generar_tabla.py`) y sus CSV: el pipeline
  de 1000 casos es el que reproduce la validación final.
- La aplicación principal: no se incluye. Sus documentos de producto, que antes estaban
  en `docs/`, se han movido a `proyecto/` para conservarlos; no forman parte del núcleo
  científico ni del reverse engineering.

---

## Cómo empezar

1. Lee `GUIA-CBD-2026.md` para el contexto y `CALCULADORAS-CBD-REFERENCIA.md` para la
   comparativa.
2. Abre `thetree/calculadora-replica.html` con doble clic: funciona offline y expone
   `window.CalculadoraTheTree`.
3. Para entender la fórmula, ve a `thetree/FUNCIONES-REVERSO.md`.
4. Para comprobar la validación, lee `thetree/VALIDACION-1000.md` y
   `thetree/datos/validacion-1000.csv`.
5. Para reproducir, sigue `thetree/README.md` (paso 3 requiere `jsdom`).

---

## Tamaño y procedencia

- Unos **390 KB** en total, sin la instantánea HTML de 455 KB.
- Datos capturados entre el 3 y el 4 de diciembre de 2026.
- La validación de The Tree se hizo contra el servidor real: 500/500 respuestas válidas,
  0 fallos, latencia media 27,6 s con 14 hilos.
- Las fórmulas de Eurogrow, myCBD y Arkano se reprodujeron desde su JavaScript público;
  los derechos pertenecen a sus sitios. Se guardan solo como evidencia técnica.

---

## Si se publica en GitHub

- No hace falta incluir `node_modules/` ni `__pycache__/`.
- El paso 3 del pipeline necesita `jsdom`; documéntalo en el README del repo o añade un
  `package.json` mínimo.
- Revisa que la licencia del nuevo repositorio sea compatible con la publicación de los
  extractos JS de terceros; si no, enlaza a los archivos originales en lugar de
  redistribuirlos.
- Mantén la fecha de cierre y actualiza la guía si cambia la ley (por ejemplo, el
  régimen estadounidense del 11 de diciembre de 2026).
