# Revisión general — v261202-0016

**Fecha:** 2026-12-02
**Alcance:** todo el proyecto tras F00, F01, F02, F08 y F10.
**Método:** lectura completa del archivo, medición de contraste, 648 combinaciones ejecutadas,
recuento de código muerto y contraste contra las propuestas originales.

---

## 1. Resumen

| Área | Estado | Nota |
|---|---|---|
| Cálculo y lógica | Bueno | 96 aserciones, 0 fallos; matriz de 972 casos |
| Coherencia clínica | Buena, con una tensión de diseño | cifras citadas y ninguna contradicción numérica |
| Accesibilidad | Buena | textos ≥5,47:1; falla el borde de los campos |
| UX | Aceptable | el resultado se ha vuelto un muro; queda andamiaje visible |
| Arquitectura | **Riesgo a medio plazo** | 73 KB y creciendo; tests fuera del repositorio |
| Documentación | Buena | plan, changelog, informe, pero sin historial de cambios real |

**Lo que está bien y conviene no tocar:** la separación datos / cálculo / render ha aguantado
cinco funcionalidades sin reescribirse; cada cifra clínica tiene fuente; las alertas van
ordenadas por gravedad y no por antigüedad; el tema oscuro está completo; el modal y el
`<details>` son nativos y funcionan con teclado.

---

## 2. Hallazgos

### S1 · Correctitud — resultados que mienten (el más importante)

Verificado en ejecución:

| Escenario | Qué pasa | Por qué importa |
|---|---|---|
| Introducir una edad inválida y calcular | La tarjeta **sigue mostrando 17,5 mg** de la vez anterior | Hay un error arriba y una cifra válida abajo, con los mismos datos de siempre |
| Cambiar el peso de 70 a 140 después de calcular | La cifra **sigue en 17,5 mg** hasta pulsar el botón | El usuario puede leer un número que ya no corresponde a lo que ve |

En una calculadora de dosis esto es el peor tipo de fallo: no rompe, **miente con seguridad**.
Un formulario normal puede vivir con ello; este no.

**Arreglo propuesto (≈30 min):**
1. Si `calcularDosis` devuelve error, ocultar `#results`.
2. Al modificar cualquier campo después de calcular, marcar la tarjeta como desactualizada
   (clase `.is-stale` + texto «los datos han cambiado, vuelve a calcular») y atenuarla.

### S2 · Campo «sexo» que no calcula nada

Se recoge y no se usa en ninguna parte: el usuario lo rellena creyendo que ajusta la dosis.
No existe un ajuste mg/kg por sexo en la literatura de CBD, así que **lo honesto es quitarlo**,
no inventarlo. (Alternativa: mantenerlo etiquetado como «solo para el registro», pero entonces
debe decirse.)

### S3 · La app advierte de lo que ella misma recomienda

Sobre 648 combinaciones (6 pesos × 9 condiciones × 3 gravedades × 4 vías):

| Mensaje | Frecuencia |
|---|---|
| ⚠️ Supera el umbral de interacciones (70 mg) | **54 %** |
| 💡 Supera la ADI de la FSA | **37 %** |
| ✅ Dentro de los rangos | **9 %** |

No es un error de cálculo: el dolor crónico y la epilepsia necesitan dosis altas de verdad. Es
un problema de **diseño de la comunicación**: en la mayoría de los casos la app presenta su
propia recomendación como un aviso, y el mensaje tranquilizador es residual.

**Propuesta:** separar dos cosas que ahora van mezcladas.
- La **ADI** (0,15 mg/kg/día) es un límite de *consumo crónico en alimentos para adultos sanos*.
  Toda dosis terapéutica lo supera por definición. Debería ser una **línea fija de contexto**,
  no una alerta que salta siempre.
- El **umbral de 70 mg** sí merece alerta, pero contextualizada: en dolor crónico o epilepsia
  es lo esperable y lo que exige supervisión médica, no una sorpresa.

Resultado esperado: el ámbar vuelve a significar algo.

### S4 · Accesibilidad

Medido, no estimado:

- **Textos:** todos entre 5,47:1 y 16,3:1 en ambos temas. ✅
- **Borde de los campos:** `#cbd5e1` sobre blanco = **1,48:1**. WCAG 1.4.11 pide ≥3:1 para el
  límite de un control, y ese borde es el *único* indicador del campo. ❌
  Arreglo de dos líneas: oscurecer el borde solo en `input, select`.
- **Tamaños pequeños:** `.vg-k` 11,5 px, `.ia-foot` 11,8 px, `.hint` 12 px. No incumplen nada,
  pero están en el límite de lo legible en móvil.
- Lo que sí está bien: foco gestionado en el modal, `aria-live` en resultados y contador,
  `<details>` nativo, etiquetas asociadas a sus casillas, `Escape` cierra.

### S5 · Andamiaje a la vista

`#debug` es el **primer bloque de la aplicación** y muestra «✅ Listo. Pulsa "Calcular"» de forma
permanente. Es instrumental de desarrollo expuesto al usuario final. Propuesta: mostrarlo solo
con `?debug` en la URL, o convertirlo en un aviso que aparece únicamente cuando hay un error.

### S6 · Arquitectura y mantenimiento

| Hecho | Consecuencia |
|---|---|
| 73 KB, 1 648 líneas, 951 de JS en un solo IIFE | F12 (pestañas) + F16 (diario) lo llevarán a 150–200 KB |
| **Los 96 tests viven en `~/.cache`** | No están en el proyecto. En una sesión nueva no hay red de seguridad |
| 5 versiones HTML en la raíz + 5 en `BackUps` (una duplicada) | El historial son ficheros; no hay diffs ni vuelta atrás selectiva |
| Sin `git` | No hay forma de ver qué cambió entre versiones sin abrir dos ficheros |

Dos decisiones que conviene tomar **antes** de F12:
1. **Tamaño:** ¿seguir monolítico o partir el JS en dos `<script defer>` cuando pase de ~120 KB?
   Partirlo sigue siendo local y sin build, pero rompe el «un solo archivo».
2. **Tests:** moverlos a `tests/` dentro del proyecto, con un README de cómo ejecutarlos
   (`node` + `jsdom`, dependencia de desarrollo, no se distribuye).

### S7 · Menores

- `<title>` sin versión: al abrir dos ficheros no se distingue cuál es cuál.
- Sin `@media print` — lo necesitará F06 (exportar el plan).
- `#calcBtn` declarado y nunca usado por JS.
- El aviso legal del pie y el banner superior dicen casi lo mismo.
- `BackUps/calculadora_CBD_v261202-0012.html` es idéntico a `..._pre-F00.html`.

---

## 3. Cobertura de las propuestas originales

7 de 15 implementadas (más F00 y el shell F12, que no estaban en la lista).

| # | Propuesta | ID | Estado |
|---|---|---|---|
| 6 | Objetivos de bienestar | F08 | ✅ |
| 7 | Verificador de interacciones | F10 | ✅ |
| 8 | Guía de biodisponibilidad y tiempos | F02 | ✅ |
| 9 | Aviso legal y de edad más visible | F01 | ✅ |
| 1 | Diario de consumo y síntomas | F16 | ⬜ |
| 2 | Historial de cálculos | F04 | ⬜ |
| 3 | Recordatorios | F18 | ⬜ |
| 4 | Ajuste por experiencia previa | F07 | ⬜ |
| 5 | Pauta de titulación | F09 | ⬜ |
| 10 | Calculadora para mascotas | F15 | ⬜ |
| 11 | Comestibles y recetas | F13 | ⬜ |
| 12 | Tópicos | F14 | ⬜ |
| 13 | Selección de espectro | F11 | ⬜ |
| 14 | Conversor gotas ↔ ml ↔ mg | F05 | ✅ (`v261202-0020`) |
| 15 | Exportar o compartir | F06 | ⬜ |
| — | Tooltips / modo aprendizaje | F03 | ✅ (`v261202-0019`) |

---

## 4. Orden recomendado antes de seguir con funcionalidades

1. **S1 — resultados obsoletos.** Es el único hallazgo que puede inducir a error a alguien que
   se esté dosificando. Media hora.
2. **S6b — llevar los tests al proyecto.** Sin esto, cada sesión empieza sin red.
3. **S4 — borde de los campos.** Dos líneas.
4. **S7 — quitar el campo sexo y esconder el panel de depuración.**
5. **S3 — reformular el aviso de ADI.** Es contenido, no código, y necesita decisión.
6. **Decidir arquitectura** (S6a) antes de F12.

Después, cerrar la Fase 1 (F03, F04, F05, F06 antes que F07/F09/F11): son más baratas, ya
tienen el terreno y desbloquean el diario.

---

## 5. Lo que esta revisión no cubre

- **Prueba en navegador real.** No hay Chrome ni Firefox disponibles en el entorno: todo se ha
  verificado con jsdom (que no aplica CSS). El contraste se ha calculado, no medido en pantalla;
  el desbordamiento en móvil está razonado, no visto.
- **Validación clínica externa.** Las fuentes están citadas, pero nadie con cualificación
  sanitaria ha revisado el conjunto.
- **Rendimiento.** Irrelevante a este tamaño.


---

## 6. Estado de las acciones (v261202-0017)

| Hallazgo | Estado |
|---|---|
| S1 · resultados obsoletos | ✅ corregido — ocultación en error + marca de desactualizado |
| S2 · campo sexo | ✅ eliminado |
| S3 · comunicación de la ADI | ⬜ pendiente de decisión de contenido |
| S4 · borde de los campos | ✅ 3,5:1 con token propio |
| S5 · panel de diagnóstico | ✅ oculto salvo error o `?debug` |
| S6a · arquitectura | ✅ decidido: monolítico |
| S6b · tests fuera del proyecto | ✅ movidos a `tests/` (112 comprobaciones) |
| S6c · sin control de versiones | ✅ `git init` + primer commit |
| S7 · menores | ✅ parcial: título con versión, `@media print`, vía a ancho completo |
| S7 · ficheros duplicados en la raíz | ⬜ requiere permiso para borrar |
