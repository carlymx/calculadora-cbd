# Calculadora de dosis de CBD

**English:** [README.md](README.md)

Aplicación web de un solo archivo que funciona sin conexión: estima una dosis **orientativa** de
CBD a partir del peso, la vía de administración y la gravedad, y la convierte en una pauta que
puedes leer, copiar, imprimir o enseñar en la farmacia.

Es una herramienta educativa, **no es consejo médico** ni sustituye a un médico o a un
farmacéutico.

---

## Qué hace

- **Punto de partida por peso.** Un rango base en mg/kg, ajustado por vía (sublingual ×1,0,
  oral ×1,3, vapeo ×0,25) y por la gravedad declarada. La cifra grande es el **total al día**; el
  reparto por toma va justo debajo.
- **Pauta, no solo un número.** El objetivo elegido trae su propio reparto (mantenimiento en 3
  tomas, mañana y noche en 2, enfoque diurno en 2, descanso nocturno en 1).
- **Plan de subida.** Por dónde empezar (50 %, 75 % o 100 % del objetivo durante una semana) y
  cómo avanzar, con la cadencia semanal atribuida a su fuente.
- **Verificador de interacciones.** 18 grupos de fármacos de la lista de la ANSM (marzo de 2025),
  con el contador de riesgo visible aunque el bloque esté plegado.
- **Espectro del producto.** Completo, amplio o aislado: se muestra como advertencia sobre lo
  que la etiqueta no dice, nunca como factor de dosis.
- **Concentraciones por producto.** La lista que quieras (`5, 10, 20`), con valor por defecto
  para cada perfil.
- **Perfiles.** Uno por persona, más un modo mostrador que no escribe nada, guarda su historial
  en memoria y puede imprimir, pero no copiar ni descargar.
- **Historial.** Los últimos 50 cálculos de cada perfil, sin duplicados, recuperables con un
  botón.
- **Exportar e imprimir.** Plan en texto para copiar o descargar, hoja impresa maquetada y
  hoja informativa opcional clonada de la Ayuda.
- **Datos bajo tu control.** Todo vive en `localStorage` en un documento versionado con cadena
  de migraciones; exportar e importar en JSON; borrado total desde el panel de ajustes.

La interfaz está en castellano.

## Cómo usarla

- **En línea:** <https://carlymx.github.io/calculadora-cbd/>
- **Sin conexión:** descarga `calculadora_cbd.html` y ábrelo con doble clic. Sin servidor, sin
  compilación, sin red. Funciona desde un pendrive o desde `file://`.

`index.html` existe solo para dar a GitHub Pages un punto de entrada; redirige a
`calculadora_cbd.html`.

## Pruebas

475 comprobaciones con [jsdom](https://github.com/jsdom/jsdom): se carga el HTML, se ejecuta su
JavaScript y se comprueba el resultado como lo haría una persona. Sin navegador y sin
verificación visual.

```bash
cd tests
npm install      # solo la primera vez
npm test
```

`node run.js ../calculadora_cbd.html` prueba un fichero concreto. Lo que los tests no pueden ver
(maquetación, contraste, vista previa de impresión) está en
`referencias/proyecto/PRUEBA-MANUAL.md`.

## Estructura

| Ruta | Qué es |
|---|---|
| `calculadora_cbd.html` | La aplicación entera: CSS y JavaScript incluidos, sin dependencias |
| `index.html` | Redirección para GitHub Pages |
| `PLAN.md` | Documento único de contexto y hoja de ruta: arquitectura, convenciones, decisiones, fases, trampas |
| `CHANGELOG.md` | Una entrada por versión: qué cambió, por qué, con qué fuentes, cómo se verificó |
| `tests/` | La batería de comprobaciones |
| `referencias/` | Documentación de apoyo (ver abajo) |

`referencias/` contiene la guía clínica que alimenta los textos de la app
(`GUIA-CBD-2026.md`), una comparativa de seis calculadoras comerciales, la ingeniería inversa de
una de ellas con validación 1000/1000 y los documentos de producto (esquema de datos,
investigación de pautas, guion de prueba manual, revisión del proyecto). Es material de fondo,
no parte de la aplicación.

## Fuentes

Cada constante clínica del código lleva su fuente:

- **FSA / ACNFP-COT, octubre de 2023** — ingesta diaria admisible 0,15 mg/kg/día; 70 mg/día como
  la dosis más baja con interacciones observadas; sin ADI para menores.
- **FDA, ficha técnica de Epidiolex (2018)** — inicio 5 mg/kg/día, mantenimiento 10, máximo 20.
- **ANSM, marzo de 2025** — lista oficial de grupos de fármacos que interaccionan con CBD.
- **Millar 2018 / Perucca & Bialer 2020 / Johnson 2024** — farmacocinética y vías.

Referencias completas en `referencias/proyecto/INVESTIGACION-pauta-y-vias.md` y
`referencias/GUIA-CBD-2026.md`.

## Aviso importante

- Es una **calculadora educativa**. No diagnostica, no trata y no prescribe, y no sustituye el
  consejo profesional.
- El resultado es un **rango**, deliberadamente conservador, construido sobre referencias
  publicadas. La dosis real depende del contenido efectivo del producto, de la persona y de la
  indicación.
- **En ningún sitio se atribuyen beneficios para la salud**, ni en la app ni en el material
  impreso. Es deliberado: en España y en la UE presentar un producto de CBD con propiedades
  terapéuticas es publicidad de un medicamento, y esta herramienta no lo es.
- La situación legal del CBD cambia según el país y con el tiempo. Comprueba la norma vigente
  donde estés.
- No la uses para calcular dosis de menores de 18 años (no hay ADI para ellos) ni de mascotas, y
  consulta con un farmacéutico si tomas medicación.

## Licencia

MIT — ver [`LICENSE`](LICENSE). Puedes usar, modificar y redistribuir el código, incluso con
fines comerciales, siempre que conserves el aviso de copyright. Los textos clínicos y el
material de referencia van con la misma licencia; el material de terceros que citan (guías,
fichas de producto, código de otras calculadoras) conserva la suya.
