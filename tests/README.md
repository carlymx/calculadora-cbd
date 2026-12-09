# Tests

Verificación automática de la calculadora. Se ejecuta con **jsdom**, sin navegador: carga el
HTML, ejecuta su JavaScript y comprueba el resultado como lo haría una persona.

No se distribuye con la aplicación: `jsdom` es una dependencia de desarrollo.

## Uso

```bash
cd tests
npm install      # solo la primera vez
npm test
```

Sin argumentos se prueba **`../calculadora_cbd.html`**, el fichero publicado. Para probar otro
(por ejemplo una versión del directorio de trabajo):

```bash
node run.js ../calculadora_CBD_v261209-0051.html
```

Como en el repositorio el nombre es fijo, la versión no se puede leer del fichero: se comprueba
que `APP_VERSION` tiene el formato `vYYMMDD-NNNN`. Si el nombre sí lleva versión, además tiene
que coincidir.

## Qué comprueba

- Carga sin errores de script y arranque del formulario.
- Cálculo: matriz de combinaciones contrastada contra una fórmula recalculada aparte.
- Coherencia «dosis × tomas = total» y número de tarjetas del reparto.
- Ficha de la vía, verificador de interacciones, avisos y textos clínicos.
- Resultados obsoletos: tras un error se ocultan; al cambiar un dato se marcan.
- Teclado, foco del modal, tema y persistencia.
- Higiene: nada de `NaN`, `undefined`, estilos inline ni ids duplicados.

## Bloques (475 comprobaciones)

| Bloques | Cubre |
|---|---|
| 1–2 | Arranque y aviso legal persistente |
| 3–6 | Cifra por toma, objetivos, vía corta, factores por vía |
| 7 | Matriz de 972 combinaciones contra la fórmula recalculada aparte |
| 8–9 | Ficha de la vía y cambio de vía sin arrastrar valores |
| 10–12 | Avisos, edad, hint del objetivo, entradas inválidas |
| 13 | Modal, tema y textos clínicos |
| 15–17 | Avisos de medida imposible y verificador de interacciones |
| 18 | Teclado: `Enter` no rompe el `<details>` |
| 19–20 | Resultados que se invalidan, formulario y estilos |
| 21 | La ADI como referencia, no como alerta |
| 22 | Glosario en línea |
| 23–25 | Conversor de unidades |
| 26–29 | Consentimiento: casilla, puerta de lectura, revocación |
| 30 | La tarjeta no se estira hasta el borde de la ventana |
| 31 | Almacén: documento versionado, dedupe, tope, exportar/importar, corrupción, esquema futuro, migración y modo mostrador |
| 32 | Historial visible: contador, filas, confirmación de borrado, foco, aislamiento por perfil |
| 33 | Exportar el plan: contenido, avisos, copia idéntica para imprimir, portapapeles e impresión |
| 34 | Perfiles: crear, cambiar, renombrar, eliminar; modo mostrador sin escrituras |
| 35 | Arrancar ya en modo mostrador (documento aparte con `cbd:modo` guardado) |
| 36 | Ajustes: exportar, vista previa de importación, fusionar/reemplazar, borrados en dos pasos, actualizaciones sin repositorio |
| 37 | Varias concentraciones: tabla, guardado por perfil, edición desde ajustes, defectos del mostrador |
| 38 | Objetivos con reparto propio: etiquetas, notas por objetivo y registro en el historial |
| 39 | Experiencia previa y plan de subida: 50/75/100 %, cabecera, plan exportado e historial |
| 40 | Tipo de producto: aviso por espectro, alerta de THC, dosis intacta y plan exportado |
| 41 | Reproducir una entrada del historial: formulario, concentraciones, interacciones y entradas antiguas |
| 42 | Hoja impresa: documento maquetado, secciones, y que en mostrador se sigue generando |
| 43 | Cliente en mostrador (historial y hoja) y notas de principiante sin promesas |
| 44 | Hoja informativa opcional: clonada de la guía, no contamina el texto y sobrevive al recálculo |
| 27 | Persistencia entre visitas (documento nuevo con `localStorage` precargado) |

Los bloques 27 y 28 crean su propio `JSDOM`, porque necesitan estado limpio o métricas de
scroll simuladas. El resto comparte un único documento.

## Límites

jsdom **no aplica CSS**. Todo lo visual (contraste, desbordamiento, posición) se revisa a mano;
aquí solo se comprueba la estructura del DOM y el comportamiento del JavaScript.
