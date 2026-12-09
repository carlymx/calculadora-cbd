# Evidencias de las calculadoras de CBD

**Fecha de captura:** 2026-12-04

Estos archivos son extractos de JavaScript público, guardados únicamente para poder
reproducir y auditar las fórmulas descritas en
`../CALCULADORAS-CBD-REFERENCIA.md`. Los derechos pertenecen a sus respectivos sitios.

> **No se publican en el repositorio.** Son código ajeno: `../.gitignore` los deja fuera y solo
> existen en la copia local, para repetir la auditoría. Lo que se publica es el análisis propio
> de `../CALCULADORAS-CBD-REFERENCIA.md`, sin copiar el código.

| Archivo | Origen | Qué contiene | SHA-256 (16) |
|---|---|---|---|
| `eurogrow-tabla.js` | `https://eurogrow.es/blog/calculadora-cbd-n835` → `themes/specialdev204-bootstrap/.../script_tabla.js` | Funciones `siguientePaso`, `calcularDosisFinal`, `calcularDosisSegunRespuestas`, `calcularDosisPerros`, etc. | `30195a73e1aa0e65` |
| `mycbd-calculadora.js` | `https://www.mycbd.es/calculadora-dosis-cbd/` → `themes/mycbd/assets/js/calculadora.js` | Fórmulas `Math.round((peso/2)/concentracion)` y `Math.round(peso/concentracion)` | `647a80302069d3bc` |
| `arkanocbd-inline.js` | `https://arkanocbd.com/calculadora-gotas-cbd/` | Función `arkanoCalcularCBD` y `arkanoFormatoNumero` | `5b6f2d7296b41384` |

## Notas

- Eurogrow: el JS se carga desde un archivo aparte, no inline. La calculadora de
  personas usa factores `Leves: 1.5`, `Medios: 1.0`, `Graves: 0.5`; el comentario del
  código dice «Estos son valores de ejemplo».
- myCBD: el JS escucha el botón `#boton`; el peso se limita a 3 caracteres y solo
  admite dígitos. Multiplica por 3 para el total diario.
- Arkano: el fragmento está incrustado en el HTML como HTML-escaped; se ha desescapado
  para que sea legible. No calcula dosis, solo concentración.
- The Tree CBD no se incluye aquí porque su lógica es server-side y ya está documentada
  en `../thetree/` (análisis, réplica, bundle del tema y validación 1000/1000).

## Reproducir

```bash
# Desde esta carpeta
sed -n '37,130p' eurogrow-tabla.js
cat mycbd-calculadora.js
cat arkanocbd-inline.js
```

Los archivos pueden quedar obsoletos si los sitios cambian su código. En ese caso,
vuelve a capturarlos y actualiza los hashes y la fecha.
