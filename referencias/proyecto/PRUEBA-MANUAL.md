# PRUEBA MANUAL — qué mirar en el navegador

Los tests automáticos cubren DOM y lógica, pero **nada visual**: jsdom no calcula
maquetación. Esto es lo que conviene comprobar a ojo, en unos cinco minutos.

Abrir `calculadora_CBD_v261209-0039.html` con doble clic (Chrome o Firefox). No hace falta
servidor.

> Si algo no cuadra, apunta **navegador**, **ancho de ventana** y qué esperabas ver. Casi
> todos los fallos que han aparecido eran de maquetación o de textos que se contradecían.

---

## 1. Arranque

- Si ya aceptaste el aviso legal, **no** debe aparecer la banda superior.
- Si es la primera vez: banda superior → «Leer por qué» → guía → hay que **bajar hasta el
  final** para que aparezca la casilla → marcarla → «Entendido, cerrar» se habilita.
- El tema arranca según el sistema. Con el sistema en claro, la app debe verse clara.

## 2. Cálculo por defecto

Pulsa **Calcular** sin tocar nada más que edad y peso.

- Cifra grande: **el total al día**, con la unidad «mg de CBD al día».
- Debajo: «en 3 tomas de X mg · empieza por Y mg/día» (objetivo «Mantenimiento diario»,
  3 tomas, y experiencia «nunca» por defecto).
- Tres tarjetas: mañana, tarde y noche.
- Bloque **Plan de subida**: días 1–7 a la mitad, desde el día 8 el objetivo.
- Bloque **Tipo de producto**: «no sabes qué producto es» y qué es un COA.

## 3. Experiencia

Cambia «Experiencia con CBD» a **«Lo tomo habitualmente»** y recalcula.

- Desaparece el plan de subida (queda un «Sin rampa de inicio»).
- La cabecera ya no dice «empieza por».

## 4. Concentraciones múltiples

Escribe **`5, 10, 20`** en «Concentración del producto» y recalcula.

- Tabla con tres filas: 5 % (50 mg/ml), 10 % (100 mg/ml), 20 % (200 mg/ml).
- Cada fila con sus gotas por toma y al día.
- **Estrecha la ventana** hasta que no quepan: la tabla debe desplazarse en horizontal, no
  romper la tarjeta.

## 5. Espectro

Pon «Espectro completo (con THC)».

- Alerta amarilla con el aviso de THC y controles.
- **La cifra no cambia** al cambiar de espectro.

## 6. Historial

- Cada cálculo añade una línea con su hora.
- La `✕` **no borra**: pide confirmación en la propia fila. `Escape` cancela.
- Al borrar la última, el bloque desaparece.
- Recarga la página: el historial sigue ahí.

## 7. Exportar el plan

- «Copiar texto» → pega en un editor: debe ser el mismo texto de la vista previa.
- «Descargar .txt» → se descarga `plan-cbd-AAAAMMDD.txt`.
- **Ctrl+P**: la vista previa debe mostrar **solo el plan**, como documento: cabecera con
  marca y versión, cifra grande, tarjetas de toma, plan de subida, tablas y avisos. En negro
  sobre blanco aunque tengas el tema oscuro. Comprueba que no queda ningún trozo de la app
  (formulario, botones, historial).

## 8. Perfiles y mostrador

- Crea un perfil (＋ Nuevo) y cambia entre los dos: cada uno conserva su historial.
- Elige **🏪 Mostrador** en el selector: banda de aviso e historial vacío. Calcula algo:
  se ve en la lista, pero si recargas, desaparece.
- **En mostrador se imprime**: el botón «Imprimir / PDF» sigue ahí y `Ctrl+P` saca la hoja.
  Lo que no aparece es «Copiar» ni «Descargar .txt».
- **«Para quién es»** aparece solo en mostrador. Escribe un nombre y calcula: debe salir en la
  fila del historial, en la hoja («Para: …») y en el plan de texto.
- La hoja termina siempre con «Notas y precauciones»: alergias, niños, embarazo, conducción y
  un aviso legal. Sin mencionar beneficios.
- Marca **«Incluir información sobre el CBD»** y vuelve a `Ctrl+P`: debe añadirse una hoja
  aparte, empezando en página nueva, con las nueve secciones de la Ayuda. Desmárcala y
  desaparece.
- **Márgenes**: los pone el propio documento con relleno, así que deben verse aunque el diálogo
  esté en «Ninguno». Comprueba también las páginas segunda y siguientes de la guía: llevan aire
  arriba por su cuenta, sin depender del ajuste del navegador.
- Vuelve a tu perfil: el historial personal sigue intacto.

## 9. Ajustes (⚙️)

- **Apariencia**: automático / claro / oscuro. Con «automático», cambia el tema del sistema y
  la app debe seguirlo sin recargar.
- **Exportar todo** → `.json`. **Importar** una copia → vista previa con «nuevos / existentes»
  antes de tocar nada.
- **Borrar el historial** y **borrar todos los datos**: los dos piden confirmación, y cerrar
  el panel a medias debe desarmarlos.
- **Buscar actualizaciones**: mensaje honesto, sin red.

## 10. Tema oscuro

Repite los pasos 2, 4 y 7 en oscuro. Lo que se mira: que los textos secundarios se lean, que
la tabla de concentraciones no tenga filas invisibles y que la alerta de THC siga siendo
amarilla legible.

---

## Lo que los tests ya cubren (no hace falta repetirlo a mano)

Cálculo y redondeo, 1 296 combinaciones de la matriz, migraciones del documento, importar y
exportar JSON, borrados, deduplicación del historial, modo mostrador sin escrituras, textos
del plan y del horario. Comando:

```bash
cd tests
NODE_PATH=~/.cache/calculadora-cbd-tests/node_modules node run.js
```
