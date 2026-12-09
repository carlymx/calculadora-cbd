# PLAN — Calculadora de CBD

> **Documento único de contexto y hoja de ruta.** Antes eran tres ficheros
> (`CONTEXTO.md`, `PLAN.md` y `posibles mejoras.md`); se fusionaron al publicar el
> repositorio. Si algo de aquí contradice a otro documento, manda este.

Punto de entrada para retomar el proyecto sin historial de conversación.

- **Fecha de este estado:** 2026-12-09
- **Versión publicada:** `v261209-0051` (`calculadora_cbd.html`)
- **Idioma:** se piensa en inglés y se responde en castellano. Código y comentarios en castellano.

## 0. Cómo retomar en una sesión nueva

Este repositorio **es** el directorio de trabajo desde el 2026-12-09. No hace falta abrir nada
más, ni recordar conversaciones: todo está aquí.

```bash
cd ~/Documentos/GitHub/calculadora-cbd

git log --oneline | head -5          # qué se hizo por última vez
xdg-open calculadora_cbd.html        # abrir la app (doble clic también vale)

# las 461 comprobaciones, sin instalar nada (jsdom ya está en la caché)
cd tests && NODE_PATH=~/.cache/calculadora-cbd-tests/node_modules node run.js
```

Si la caché de jsdom desapareciera: `cd tests && npm install`.

**Lo siguiente es F12** (shell de pestañas). Antes de escribir código hay dos decisiones del
usuario sin respuesta, en §I.8: si el glosario se queda en el modal de Ayuda y si las pestañas
se ven siempre. Un shell mal montado condiciona las seis funciones que vienen detrás.

**Estado de la publicación:** repositorio local con dos commits, **sin remoto todavía**. `gh`
está roto en esta máquina (`ModuleNotFoundError: No module named 'git'`). Pendiente:

1. Crear el repositorio en GitHub y empujar (`gh repo create calculadora-cbd --public
   --source=. --push`, o a mano).
2. Confirmar el usuario de GitHub: los dos README dan por hecho `carlymx.github.io`, sin
   comprobarlo.
3. Decidir la licencia. Ahora no hay ninguna, que por defecto significa «todos los derechos
   reservados».
4. Decidir si `referencias/thetree/` se publica: GitHub Pages lo servirá tal cual si está en el
   repositorio.

**Lo que no se toca:** `~/Escritorio/Calculadora CBD/`. Es el taller viejo. Conserva `BackUps/`
(39 ficheros, hasta `v261209-0051`), que es la única copia de las versiones anteriores al
repositorio, y sus propios `CONTEXTO.md` y `PLAN.md`, superados por este documento. Está ahí
para consultar una versión antigua, nada más.

---

**PARTE I — Contexto:** qué es, cómo se ejecuta, arquitectura, convenciones, decisiones,
trampas y fuentes. Empieza aquí.

**PARTE II — Hoja de ruta:** principios, grupos de funcionalidades, fases, ciclo de revisión.

**Anexo:** las propuestas originales, tal como se recibieron.

---

# PARTE I — CONTEXTO

## I.1 Qué es

Calculadora orientativa de dosis de CBD. Un **único archivo HTML** con CSS y JavaScript
*vanilla*: sin build, sin dependencias, sin red. Se abre con doble clic y funciona offline.
Todo lo persistente vive en `localStorage`.

No es un producto médico. Toda decisión de contenido debe poder citarse, y el tono es
orientativo, nunca prescriptivo.

## I.2 Archivos

| Archivo | Papel |
|---|---|
| `calculadora_cbd.html` | **La aplicación.** Un solo archivo; la versión vive dentro, en `APP_VERSION` |
| `index.html` | Redirección de una línea a `calculadora_cbd.html`, para que GitHub Pages sirva la raíz |
| `PLAN.md` | Este documento: contexto + hoja de ruta (antes eran `CONTEXTO.md`, `PLAN.md` y `posibles mejoras.md`) |
| `CHANGELOG.md` | Una entrada por versión: qué cambió, por qué, con qué fuentes, cómo se verificó |
| `README.md` | Presentación del proyecto en inglés |
| `README_ES.md` | La misma presentación en castellano |
| `tests/` | 461 comprobaciones automáticas con jsdom |
| `referencias/` | Documentación de apoyo: guía clínica, comparativa de calculadoras, ingeniería inversa de The Tree, documentos de producto |
| `referencias/proyecto/` | `DISENO-datos.md`, `INVESTIGACION-pauta-y-vias.md`, `PRUEBA-MANUAL.md`, `REVISION-general-0016.md` |

**Este repositorio es el directorio de trabajo.** El historial de versiones es git; aquí no hay
carpeta `BackUps/`. Las 39 copias del taller anterior siguen en
`~/Escritorio/Calculadora CBD/BackUps/`, congeladas.

## I.3 Ejecutar y verificar

Desde la raíz del repositorio:

```bash
# abrir (equivale a doble clic; index.html solo redirige aquí)
xdg-open calculadora_cbd.html

# las 461 comprobaciones; sin argumento prueba calculadora_cbd.html
cd tests && NODE_PATH=~/.cache/calculadora-cbd-tests/node_modules node run.js
```

`npm install` dentro de `tests/` solo hace falta la primera vez o si se pierde la caché de
jsdom; `npm test` también vale, pero exige `node_modules` local.

**Estado ahora:** `461 OK · 0 FALLOS`. Lo que los tests no ven (maquetación, contraste, número
de páginas al imprimir) está en `referencias/proyecto/PRUEBA-MANUAL.md`.

## I.4 Estado del proyecto

| Fase | Contenido | Estado |
|---|---|---|
| 0 | Cimientos + F00 (auditoría clínica) | ✅ |
| 1 | F01 aviso · F02 biodisponibilidad · F03 glosario · F04 historial · F05 conversor · F06 exportar · almacén | ✅ |
| — | Perfiles, modo mostrador, panel de ajustes, tema y concentraciones múltiples | ✅ |
| 2 | F07 experiencia · F08 objetivo · F09 titulación · F10 interacciones · F11 espectro | ✅ |
| 3 | Shell de pestañas (F12) y herramientas F13–F15 | ⬜ |
| 4 | Diario (F16), estadísticas (F17), recordatorios (F18) | ⬜ |

Cobertura de las propuestas originales: **12 de 15**.

## I.5 Arquitectura del HTML

El `<script>` principal está organizado en capas estrictas:

```
CAPA 0 · UTILIDADES   el(), safeGet/safeSet/safeRemove, safeScroll, setDebug
CAPA 1 · DATOS        CONDICIONES, FACTOR_VIA, VIA_INFO, OBJETIVOS, INTERACCIONES,
                      GLOSARIO, LIMITES, textos legales
CAPA 1.5 · ALMACÉN    documento único `cbd:d`: cargar, migrar, guardar,
                      añadir/borrar historial, exportar, importar
CAPA 2 · CÁLCULO      parseConcentracion, calcularDosis  ← puras, sin DOM
CAPA 3 · RENDER       fila, htmlHorario, htmlDetalles, htmlViaGuia,
                      htmlAlertaInteracciones, htmlAlertas, term,
                      htmlHistorialItem, renderHistorial, textoPlan,
                      renderPerfiles, actualizarModo, crearModal,
                      refrescarAjustes, mostrarVistaPrevia, htmlTitulacion,
                      htmlEspectro, htmlPlanImpreso, htmlGuiaImpreso,
                      reproducirEntrada
CAPA 4 · ARRANQUE     HelpModal/AjustesModal (crearModal), initTheme, initLegal,
                      initConsentimiento, initPerfiles, initAjustes,
                      initConversor, initGlosario, initFormulario, calcular
```

Ninguna capa inferior conoce a la superior. Cualquier función nueva que deba reutilizarse
(historial, exportación, diario) va en CAPA 2 y no toca el DOM.

`window.cbdUltimo` guarda el último resultado completo. **De él leen el historial, el plan de
texto y la hoja impresa**: tres presentaciones del mismo cálculo, sin recalcular nada.

`window.cbdAlmacen` expone el almacén para pruebas y para el panel de ajustes. Esquema completo
en `referencias/proyecto/DISENO-datos.md`.

## I.6 Convenciones (no negociables)

- **Versión:** `vYYMMDD-NNNN`, secuencia +1 cada cambio, dentro de `APP_VERSION`. La fecha es la
  del día real. El fichero se llama siempre `calculadora_cbd.html`; un test comprueba el formato
  de la versión.
- **Un cambio = un commit.** Antes de tocar el HTML, el árbol tiene que estar limpio: el commit
  anterior **es** la copia de seguridad (`git show HEAD~1:calculadora_cbd.html >
  /tmp/v-previa.html` la recupera y se abre con doble clic). Un commit por versión, con la
  entrada del `CHANGELOG.md` dentro.
- **Nunca borrar sin permiso explícito.** Ni ficheros, ni commits, ni ramas, ni el `BackUps/`
  del taller, que ni siquiera está en este repositorio.
- **CHANGELOG por versión** con: añadido / cambiado / corregido / fuentes / verificación.
- **Commits en castellano**, con el porqué además del qué.
- **Ciclo obligatorio por funcionalidad:** investigar → copiar → implementar → revisar
  (coherencia clínica, visual, lógica, accesibilidad) → corregir → **dos pasadas limpias**.
- **Toda cifra clínica lleva fuente** en un comentario del código y en el CHANGELOG.
- **Sin estilos inline nuevos**, sin dependencias externas, sin `build`.

## I.7 Decisiones ya tomadas (no reabrirlas sin motivo)

| Tema | Decisión |
|---|---|
| Pediatría | La FSA **no fija ADI para menores**; se elimina cualquier dosis pediátrica. Solo aviso |
| Factores por vía | sublingual 1,0 · oral 1,3 · vapeo 0,25 (modelo A, ver investigación §2) |
| Cifra principal | **Total al día** (decisión revisada en `v261203-0034`); debajo, el reparto por toma |
| Tomas | **El objetivo trae su reparto**: mantenimiento (3, por defecto), mañana y noche (2), enfoque (2), descanso (1) |
| ADI de la FSA | **Referencia fija** bajo la cifra, nunca alerta: toda pauta terapéutica la supera |
| Umbral de 70 mg | Único aviso, redactado según la indicación (alta esperable o no) |
| «Alivio puntual» | Descartado como objetivo: necesita el episodio agudo del diario (F16) |
| Arquitectura | **Monolito**: un solo HTML aunque llegue a 200 KB |
| Consentimiento | Aviso de primera vez; casilla solo al llegar al final del texto; desmarcar **revoca** |
| Tema | `auto` (sistema, en vivo) por defecto; sin información, oscuro. Se elige en Ajustes |
| Concentraciones | Lista por perfil (`5, 10, 20`). Personal: `10`. Mostrador: `5, 10, 20` |
| Decimales | El punto (`2.5`): la coma separa concentraciones |
| Titulación | La cifra grande es el **objetivo**; el plan dice por dónde empezar (50 / 75 / 100 % una semana) y **también se ve en mostrador** |
| Espectro | Aviso **sin tocar la dosis**: el «efecto séquito» no permite cuantificar un factor |
| Impresión | Hoja maquetada aparte del texto. **En mostrador sí se imprime**; copiar y descargar no |
| Cliente | Solo en mostrador, opcional: va al historial, a la hoja y al plan de texto. Fuera de mostrador no se recoge |
| Notas legales | La hoja añade **siempre** alergias, niños, embarazo, conducción y aviso legal. **Nunca beneficios** |
| Hoja informativa | Casilla opcional junto a Imprimir: clona la **guía de Ayuda**. Misma fuente, sin resumen paralelo |
| Datos de salud | Todo local, sin red, borrado manual con confirmación |
| Almacén | **Una sola clave** `cbd:d` con documento versionado, no una clave por cosa |
| Historial | Se escribe **al pulsar «Calcular»**, deduplicado, tope 50 por perfil |
| Entrada de historial | Guarda entrada **y salida** + `motor`: no se recalcula el pasado |
| Esquema más nuevo | Se lee y **no se escribe**: abrir un backup viejo no degrada los datos |
| Perfil de mostrador | **Una opción más del selector**, no un botón aparte. No escribe nada; su historial vive en memoria. Imprime, pero no copia ni descarga |
| Red | Ninguna, salvo el botón explícito de actualizaciones |
| Recordatorios | Aviso honesto del límite del navegador; nunca prometer fiabilidad |

## I.8 Pendiente inmediato

**Fases 1 y 2 cerradas.** Lo siguiente es **F12: shell de pestañas**, el refactor estructural
que desbloquea F13–F18 (herramientas, diario, estadísticas, recordatorios).

Propuesta para F12: empezar con **dos pestañas** (Calculadora / Herramientas), mover ahí el
conversor, verificar que nada se rompe, y añadir el resto conforme se implementen. Un shell mal
montado condiciona las seis funciones siguientes.

**Dos decisiones pendientes del usuario** (preguntadas, sin respuesta todavía):

1. ¿El glosario baja a Herramientas o se queda en el modal de Ayuda? Propuesta: se queda.
2. ¿Las pestañas se ven siempre o solo cuando la segunda tiene contenido? Propuesta: siempre.

Cuando el repositorio esté publicado: rellenar `REPO_ACTUALIZACIONES` con su URL y activar la
comprobación de versiones de la app.

## I.9 Trampas conocidas (han costado tiempo)

- **jsdom no aplica CSS.** Contraste, desbordamiento y posición se calculan o razonan a mano;
  los tests solo cubren DOM y JavaScript. No dar por verificado nada visual.
- **jsdom devuelve 0 en `scrollHeight`/`clientHeight`.** Para probar la puerta de lectura hay
  que inyectar las propiedades con `Object.defineProperty`.
- **`dispatchEvent` ignora `disabled`**; `HTMLElement.click()` sí lo respeta. Hay una guarda
  propia en el manejador por si acaso.
- En jsdom `getComputedStyle` es `window.getComputedStyle`.
- Las pruebas deben esperar al evento `load`: los scripts se ejecutan durante el parseo.
- `<input type="number">` sanea a cadena vacía lo que no es número.
- **`[hidden]` no basta** si la clase fija `display` (p. ej. `.legal-banner` es `flex`):
  hace falta una clase `is-hidden` con `display: none`.
- El mismo número significa cosas distintas según la vía (mg por porción frente a % / mg/ml):
  al cambiar de vía hay que vaciar el campo, ya está resuelto en
  `limpiarConcentracionIncompatible`.
- `body` es flex: sin `align-items: flex-start` la tarjeta se estira a 100vh y deja hueco
  bajo el pie.
- **Un documento sin `schema` es un esquema 0 legítimo**, no corrupción: se migra. Solo se
  rechaza lo que no parece un documento (sin `perfiles`, `historial` ni `diario`).
- **`schema` mayor que el nuestro ⇒ solo lectura.** Si no, abrir una copia antigua
  reescribiría los datos buenos con la forma antigua.
- `localStorage` en `file://` comparte origen entre ficheros: una versión nueva ve los datos
  de la anterior en el mismo navegador, y una copia vieja también los ve.
- Cada entrada de historial guarda **su** `motor` y su `offsetMin`: sin eso, ni el pasado ni
  el calendario sobreviven a un cambio de fórmula o de zona horaria.
- **Un botón destructivo «armado» sobrevive al cierre del modal.** Pulsarlo una vez, cerrar y
  reabrir dejaba el borrado a un solo clic. `reiniciarPanel()` desarma todo al abrir y al cerrar.
- **Una clase sin regla no oculta nada.** `is-hidden` se usó durante dos versiones sin estar
  definida: el bloque se veía igual. Ahora es una utilidad con `!important`. Y jsdom **sí**
  aplica `display` de los estilos de clase, así que `getComputedStyle(...).display` es una
  comprobación válida: úsala en lugar de mirar solo `classList`.
- **`firmaEntrada` tiene que incluir todo campo nuevo que cambie el resultado o los avisos.**
  Se olvidó con `experiencia` y con `espectro`: dos cálculos distintos se fundían en una sola
  entrada del historial y el usuario veía el plan del primero.
- **La dosis de inicio se redondea sobre el total, no sobre la toma.** Si se redondea la toma,
  «la mitad de 35.0» sale 17.6 y parece un error; el cociente por toma (8.8) se muestra tal cual.
- **`\s` también corta por espacio duro.** El envoltorio del plan debe partir por
  `[ \t\n\r\f\v]+`, o el NBSP de «(50 mg/día)» no sirve de nada.
- **Los márgenes del papel se hacen con relleno, no con `@page`.** Depende del ajuste «Márgenes»
  del diálogo de impresión: con «Ninguno», el navegador ignora `@page` y la hoja sale al ras. El
  relleno horizontal se aplica a **todas** las páginas; el vertical solo al principio y al final,
  así que cada sección de la guía lleva el suyo arriba y `page-break-inside: avoid`.
- **`@page` sí lo acepta jsdom.** En `v0041` lo culpé de un «Could not parse CSS stylesheet» que
  venía de **una llave de más** al recortar el bloque de CSS. Ante un error de hoja de estilos,
  contar llaves antes de descartar la regla.
- Un comentario de CSS que mencione literalmente `@media print` rompe cualquier test que
  localice el bloque partiendo por esa cadena. Ya pasó una vez.
- Al recortar un bloque de CSS por índices, comprobar el equilibrio de llaves: un `}` de más
  invalida la hoja entera y jsdom lo detecta, pero el síntoma no dice dónde está.
- **GitHub Pages exige `index.html` en la raíz del proyecto**: sin él, la URL del repositorio da
  404. Cualquier otro fichero se sirve, pero hay que pedirlo por su nombre completo.
  `index.html` solo redirige; la app es `calculadora_cbd.html`.
- **El nombre del HTML está cableado en dos sitios**: `tests/run.js` lo prueba por defecto y
  `index.html` redirige a él. Si algún día se renombra, hay que tocar los dos.
- **Las rutas de la documentación cambiaron al publicar**: `docs/` ya no existe; los documentos
  de producto están en `referencias/proyecto/` y la guía clínica en `referencias/`.

## I.10 Fuentes ya usadas

- **FSA / ACNFP-COT, octubre 2023** — ADI 0,15 mg/kg/día (10 mg en 70 kg); 70 mg/día =
  1 mg/kg/día como dosis más baja con interacciones observadas; sin ADI para menores.
- **FDA, ficha de Epidiolex (2018)** — 5 mg/kg/día de inicio, 10 de mantenimiento, máx 20.
- **ANSM, marzo 2025** — lista oficial de grupos de fármacos que interaccionan con CBD.
- **Millar 2018 / Perucca & Bialer 2020 / Johnson 2024** — farmacocinética y vías.

Detalle y enlaces en `referencias/proyecto/INVESTIGACION-pauta-y-vias.md` §4.

## I.11 Cómo trabajar con el usuario

- Prefiere ver el porqué de cada decisión y que se le señalen los fallos, incluidos los míos.
- Ha corregido varios errores reales revisando el resultado: **verificar antes de dar por bueno**.
- Antes de operaciones destructivas: avisar, explicar alcance y pedir permiso.
- Le interesa la coherencia clínica por encima de la estética, y la estética por encima de
  añadir funciones.

---

# PARTE II — HOJA DE RUTA

Punto de partida cuando se escribió este plan: `calculadora_CBD_v261202-0012.html` (855 líneas,
37 KB). Un solo archivo, HTML + CSS + JS *vanilla*, sin dependencias ni build, con dos patrones
reutilizables: el **modal** (`#helpModal`) y el **sistema de tema** (variables CSS y
`data-theme`).

## II.1 Principios del proyecto

1. **Un solo archivo portable.** Nada de npm, CDN ni build. Se abre con doble clic y
   funciona offline. Todo lo nuevo respeta esto.
2. **Sin backend.** Persistencia en `localStorage`, con envoltorio `safeGet`/`safeSet`
   tolerante a modo privado y cuota llena.
3. **Nada de cifras inventadas.** Cada constante clínica nueva debe poder citarse
   (FSA, EMA, ANSM, ficha técnica de Epidiolex) y quedar documentada en el código con
   un comentario de fuente.
4. **La seguridad manda sobre la estética.** Cuando utilidad y "quedar bien" chocan,
   gana el aviso claro. La app nunca debe parecer una prescripción.
5. **Integración visual, no acumulación.** Ninguna función nueva añade un bloque suelto
   al final del formulario: entra en la pestaña o el componente que le corresponde (§II.5).

---

## II.2 Versiones y copias de seguridad

> Se reescribió el 2026-12-09 al convertir el repositorio en el directorio de trabajo. Antes
> describía el esquema de ficheros versionados y la carpeta `BackUps/`.

### Convención de nombre

La versión vive **dentro** del fichero, en `var APP_VERSION`:

```
v261209-0051
└ fecha ┘└ seq ┘
```

`NNNN` sube de uno en uno; si cambia el día, vuelve a `0001`. El fichero se llama siempre
`calculadora_cbd.html`: GitHub Pages, el `index.html` que redirige y los tests dependen de ese
nombre.

### Regla de copia

```bash
git status                       # debe estar limpio antes de empezar
# ... editar calculadora_cbd.html ...
cd tests && NODE_PATH=~/.cache/calculadora-cbd-tests/node_modules node run.js
git add -A && git commit -m "v261209-0052: <qué cambia y por qué>"
```

- El **commit anterior es la copia de seguridad**: git guarda el fichero entero, no hay carpeta
  que mantener ni md5 que comparar.
- Para mirar o abrir una versión anterior:
  `git show HEAD~1:calculadora_cbd.html > /tmp/v-previa.html`.
- Cada versión lleva su entrada en `CHANGELOG.md`, en el mismo commit que el HTML.
- `~/Escritorio/Calculadora CBD/BackUps/` (39 ficheros, hasta `v261209-0051`) **no se borra**:
  es la única copia de las versiones anteriores al repositorio.

### Tamaño del riesgo

Cada paso debe ser **reversible por commit**, no por «deshacer cambios». Si una funcionalidad no
se puede revertir volviendo a un commit, está mal planteada.

---

## II.3 Criterios de clasificación

Las tablas marcan con ✅ lo ya implementado. **Los grupos A y B están cerrados enteros**; solo
queda el grupo C (F12–F18).

**Esfuerzo** (en este codebase concreto, no en abstracto):

| Nivel | Significado | Techo orientativo |
|-------|-------------|-------------------|
| **S** | Datos estáticos + render. Reutiliza modal, tarjetas o `info-row`. | ≤ 80 líneas, sin estado nuevo |
| **M** | Lógica nueva o estado persistente nuevo, pero dentro de la ventana actual. | 80–250 líneas |
| **L** | Cambia la arquitectura de la página (pestañas, vistas, CRUD, permisos del navegador). | > 250 líneas o varios ficheros de estado |

**Utilidad** para el usuario real (alguien que se está dosificando, no un turista):

| Nivel | Significado |
|-------|-------------|
| **Alta** | Cambia lo que el usuario hace o evita un daño. Sin ella la app está coja. |
| **Media** | Mejora clara de comprensión o comodidad. Se nota, no es imprescindible. |
| **Baja** | Nice to have. No justifica una fase propia. |

---

## II.4 Grupos

### Grupo A — Victorias rápidas (S, utilidad alta o media)

Se pueden hacer casi en cualquier orden, una detrás de otra, sin tocar la arquitectura.
Cada una es una sesión corta y una copia de seguridad.

| ID | Funcionalidad | Esf. | Util. | Depende de | Dónde vive |
|----|---------------|------|-------|-----------|-----------|
| **F00** ✅ | Auditoría de coherencia clínica del texto actual | S | Alta | — | Texto de ayuda + constantes |
| **F01** ✅ | Aviso legal y de edad prominente | S | Alta | — | Cabecera: aviso de primera vez |
| **F02** ✅ | Guía de biodisponibilidad y tiempos de efecto | S | Alta | — | Tarjeta de resultados |
| **F03** ✅ | Tooltips / glosario educativo | S | Media | — | Global (delegación de eventos) |
| **F04** ✅ | Historial de cálculos | S | Alta | Ajustar `calcular()` | Ventana principal (bloque colapsable) |
| **F05** ✅ | Conversor gotas ↔ ml ↔ mg | S | Media | — | Pestaña *Herramientas* |
| **F06** ✅ | Exportar / compartir el plan | S | Media | F02, F04 | Botón en resultados |

### Grupo B — Motor de cálculo v2 (M, utilidad alta)

Tocan la fórmula y el modelo de datos. Deben hacerse **después** del Grupo A, porque el
historial (F04) y la exportación (F06) tienen que guardar los campos nuevos.

| ID | Funcionalidad | Esf. | Util. | Depende de | Dónde vive |
|----|---------------|------|-------|-----------|-----------|
| **F07** ✅ | Ajuste por experiencia previa | M | Alta | — | Formulario, junto a gravedad |
| **F08** ✅ | Objetivos de bienestar (horario y reparto) | M | Alta | — | Formulario + tarjeta de pauta |
| **F09** ✅ | Pauta de titulación gradual | M | Alta | F07, F08 | Tarjeta de resultados (pestaña propia) |
| **F10** ✅ | Verificador de interacciones medicamentosas | M | **Muy alta** | — | Formulario (bloque) + alertas |
| **F11** ✅ | Selección de espectro (full/broad/isolate) | M | Media | F10 (comparte avisos) | Formulario |

### Grupo C — Nuevos modos y vistas (M–L)

Aquí la página deja de ser "un formulario" y pasa a ser "una app con pestañas".
Requiere el **shell de pestañas (F12)** como trabajo previo.

| ID | Funcionalidad | Esf. | Util. | Depende de | Dónde vive |
|----|---------------|------|-------|-----------|-----------|
| **F12** | Shell de pestañas + tokens de componente | L | Alta (habilitador) | — | Estructura general |
| **F13** | Calculadora de comestibles y recetas | M | Alta | F12 | Pestaña *Herramientas* |
| **F14** | Calculadora de tópicos | M | Media | F12, F13 (motor común) | Pestaña *Herramientas* |
| **F15** | Calculadora para mascotas | M | Media | F12, F13 | Pestaña *Herramientas* (modo aparte) |
| **F16** | Diario de consumo y síntomas | L | **Muy alta** | F12, F04 | Pestaña *Diario* |
| **F17** | Estadísticas del diario | M | Media | F16 | Pestaña *Diario* |
| **F18** | Recordatorios de tomas | L | Media-alta | F12, F09 | Pestaña *Calendario* |

> Nota de numeración: las propuestas originales son 15; aquí se añaden F00 (auditoría) y
> F12 (shell) porque son trabajo real que no estaba listado y sin ellas el resto se
> construye mal.

---

## II.5 Mapa de integración visual

La regla: **una pestaña = una pregunta del usuario**. Si una función no responde a
ninguna de estas preguntas, no merece pestaña; va dentro de otra.

```
┌─ Calculadora ─────────────────────────────────────────────────┐
│  "¿Cuánto me tomo?"                                           │
│  · Formulario base (edad, peso, vía, condición, gravedad)     │
│  · + F07 experiencia   + F08 objetivo   + F11 espectro        │
│  · + F10 interacciones (bloque colapsable, con contador       │
│        de riesgo visible incluso cerrado)                     │
│  · Resultado: dosis + F02 biodisponibilidad + alertas         │
│  · F09 titulación (sub-bloque "plan de subida")               │
│  · F06 exportar                                               │
│  · F04 historial (colapsado al pie)                           │
└───────────────────────────────────────────────────────────────┘
┌─ Diario ──────────────────────┐ ┌─ Calendario ────────────────┐
│  "¿Cómo me está yendo?"       │ │  "¿Cuándo me toca?"         │
│  · F16 registro de tomas      │ │  · F18 recordatorios        │
│  · F17 estadísticas simples   │ │  · vista de tomas del día   │
└───────────────────────────────┘ └─────────────────────────────┘
┌─ Herramientas ────────────────────────────────────────────────┐
│  "Necesito calcular otra cosa"                                │
│  · F05 conversor de unidades                                  │
│  · F13 comestibles / recetas                                  │
│  · F14 tópicos                                                │
│  · F15 mascotas (sub-modo con aviso propio)                   │
└───────────────────────────────────────────────────────────────┘
```

**Por qué así:**

- **F09 (titulación) no es una pestaña.** Es la respuesta a "¿y ahora cómo empiezo?".
  Sale del mismo cálculo; separarla obliga al usuario a llevar números a mano.
- **F18 (recordatorios) sí es pestaña.** Vive en el tiempo, no en el cálculo. Comparte
  vista con el diario solo en apariencia: el calendario mira adelante, el diario atrás.
- **F05 no va en la calculadora principal.** Es una utilidad transversal (la usan
  comestibles, tópicos y mascotas). Sacarla a *Herramientas* evita duplicarla.
- **F15 (mascotas) es sub-modo, no pestaña.** Comparte toda la mecánica de concentración
  con F13/F14; lo único distinto son los factores y un aviso legal más duro.

**Sistema visual.** F12 introduce los tokens que faltan (`--space-*`, `--font-*`,
`--radius-sm/lg`, estados `:focus-visible`, `.card`, `.fieldset`, `.chip`, `.tabbar`) y
una única función `renderTab()`. Todo lo del Grupo C usa esos tokens; nada de estilos
inline nuevos salvo casos justificados.

---

## II.6 Sinergias (implementar juntas o encadenadas)

| Pareja | Por qué se refuerzan |
|--------|----------------------|
| **F09 titulación ↔ F08 objetivo ↔ F07 experiencia** | Las tres alimentan la misma decisión: dosis inicial, ritmo de subida y reparto horario. Hacerlas por separado obliga a reescribir el motor tres veces. |
| **F10 interacciones ↔ F11 espectro ↔ F01 aviso legal** | Los tres son "avisos". Comparten componente de alerta y deben hablar el mismo tono. |
| **F13 comestibles ↔ F14 tópicos ↔ F05 conversor** | El mismo motor: mg totales ÷ nº de porciones (o ÷ ml de base). Una sola función, tres entradas. |
| **F04 historial ↔ F06 exportar ↔ F16 diario** | Los tres leen el mismo *snapshot* de cálculo. Si el snapshot no está bien definido en F04, F06 y F16 duplican lógica. |
| **F16 diario ↔ F17 estadísticas ↔ F18 recordatorios** | Comparten modelo de "toma" (fecha, hora, mg, vía, valoración). Definirlo una vez. |

**Deudas de F02 — resueltas en F08** (`v261202-0015`). Informe completo en
`referencias/proyecto/INVESTIGACION-pauta-y-vias.md`:

1. **Reparto fijo de 3 tomas** → resuelto. El número de tomas sale del objetivo (1–3) y ahora
   se puede elegir en el formulario; con una vía de efecto corto se propone una tercera por
   defecto. La cifra principal es el **total diario**, con el reparto por toma justo debajo
   (`v261203-0034`; antes era la dosis por toma).
2. **`FACTOR_VIA` sin respaldo** → aplicado el modelo A: sublingual 1,0 · oral 1,3 ·
   vapeo 0,25. Con ello el cociente oral:vapeo queda en 5,2, que es la relación de
   biodisponibilidad publicada.

**Sigue pendiente por diseño:** «alivio puntual» como objetivo. Una dosis de rescate necesita
el concepto de episodio agudo que aporta el diario (F16); sin él sería una cifra inventada.

---

## II.7 Roadmap por fases

Cada fase termina en una versión publicada: `APP_VERSION` subida, entrada en `CHANGELOG.md` y
su commit. Una fase no se abre hasta cerrar la anterior.

### Fase 0 — Cimientos (sin funcionalidad visible) — *histórica, cerrada*

- Crear `BackUps/` con la copia de la versión actual (ya existe; renombrar a `_pre-F00`).
- Crear `CHANGELOG.md`.
- **F00**: auditar el texto clínico existente. Problemas ya detectados:
  - El modal dice "0,15 mg/kg/día → 10 mg/día" y a la vez "1 mg/kg/día en niños".
    Hay que decidir si se menciona pediatría y con qué fuente.
  - El umbral de 70 mg/día se presenta como "el más bajo evaluado"; conviene citar el
    documento de la FSA (octubre 2023) de forma verificable.
  - `FACTOR_VIA` (vapeo 0,5 / oral 2,0) no tiene fuente ni comentario. Documentarlo o
    suavizarlo a "ajuste orientativo".
- Separar en el JS la **capa de datos** (`CONDICIONES`, `FACTOR_VIA`, textos) de la
  **capa de cálculo** y de la **capa de render**. Hoy están mezcladas en `calcular()`.
  Esto es lo que hace posible F04, F06 y F16 sin reescribir.

**Criterio de cierre:** la app se comporta exactamente igual; solo cambia la estructura
interna y el texto corregido.

### Fase 1 — Victorias rápidas (Grupo A)

Hechas: **F01 ✅ F02 ✅ F03 ✅ F04 ✅ F05 ✅ F06 ✅** y la **capa ALMACÉN**. **Fase 1
cerrada.**

La capa ALMACÉN se adelantó a F04 porque, sin ella, el historial habría que reescribirlo al
llegar los perfiles y la exportación. Ya registra cada cálculo en `cbd:d`.

- F04 antes que F06: la exportación consume el mismo snapshot que el historial.
- Ambos parten de `window.cbdUltimo`, que ya se rellena en cada cálculo.
- F05 se adelantó porque no dependía de nada y sirvió de ensayo del bloque plegable que
  reutilizarán las herramientas.

**Criterio de cierre:** las seis funcionan, el tema oscuro las cubre, y el historial
sobrevive a recargar la página.

### Fase 2 — Motor v2 (Grupo B)

Orden real: **F08 ✅ → F10 ✅ → F07 → F09 → F11**. Se adelantó F08 porque resolvía las dos
deudas de F02 y cambiar los factores dos veces habría movido las cifras en vano.

- F10 primero porque es la de mayor utilidad y la más independiente del motor.
- F07 y F08 juntas: ambas añaden un factor y un campo; hacerlas por separado duplica
  el trabajo en `calcular()` y en el historial.
- F09 al final: necesita el modelo de dosis inicial y objetivo ya estabilizado.
- F11 cierra el grupo: es la de menor impacto y reutiliza el componente de avisos.

**Criterio de cierre:** cada resultado nuevo se guarda en el historial con todos sus
campos; ninguna combinación de opciones produce una cifra sin justificación visible.

### Fase 3 — Shell de pestañas + Herramientas

- **F12** shell y tokens (refactor visual, sin features nuevas). Primer paso acordado: dos
  pestañas (Calculadora / Herramientas) con el conversor movido; el resto se añade al
  implementarlo.
  **Pendiente de decidir:** si el glosario pasa a Herramientas (propuesta: se queda en Ayuda) y
  si las pestañas se ven siempre (propuesta: sí).
- **F13 → F14 → F15** sobre el mismo motor de concentración.

**Criterio de cierre:** navegación por teclado entre pestañas, estado de la pestaña
activa recordado en `localStorage`, y ningún estilo inline nuevo.

### Fase 4 — Diario y tiempo

- **F16** diario → **F17** estadísticas → **F18** recordatorios.

**Criterio de cierre:** exportar el diario a texto/JSON; los recordatorios degradan con
elegancia si el navegador niega el permiso.

---

## II.8 Ciclo de revisión de cada funcionalidad (loop obligatorio)

Ninguna funcionalidad se da por terminada en la primera pasada. Protocolo:

```
1. INVESTIGAR   fuentes (§II.9) → notas en el propio código + CHANGELOG
2. COPIAR       comprobar `git status` limpio: el commit anterior es la copia
3. IMPLEMENTAR  diff mínimo; datos separados de cálculo y de render
4. REVISAR (a)  coherencia clínica: ¿la cifra es defendible?
        (b)  coherencia visual: ¿respeta tokens, tema oscuro, móvil 360px?
        (c)  coherencia lógica: ¿casos límite? (0 kg, texto basura, localStorage lleno)
        (d)  accesibilidad: foco, aria, contraste, lector de pantalla
5. CORREGIR     solo lo que salga de (4)
6. VERIFICAR    repetir 4 sobre el resultado corregido — mínimo 2 pasadas limpias
7. CERRAR       subir APP_VERSION, CHANGELOG y commit
```

Una pasada cuenta como "limpia" si no encuentra nada nuevo. Se exigen **dos** limpias
seguidas; si la segunda encuentra algo, se vuelve al paso 5 y se reinicia la cuenta.

**Lista de comprobación fija** (aplicable a toda funcionalidad):

- [ ] Tema claro y oscuro, ambos con contraste suficiente.
- [ ] 360 px de ancho sin desbordamiento horizontal.
- [ ] Navegable con teclado; `Escape` cierra lo que abra.
- [ ] `aria-live` en los resultados que cambian sin recargar.
- [ ] Sin `innerHTML` con datos introducidos por el usuario (usar `textContent`).
- [ ] `localStorage` con `try/catch` y valor por defecto.
- [ ] Funciona con JS el resto de la app roto (`#debug` sigue informando).
- [ ] Sin nuevas dependencias externas.

---

## II.9 Investigación por fase

Cada implementación arranca con una pasada de fuentes. No se copia código de otras apps;
se copian **decisiones** y se citan.

| Fase | Qué investigar | Fuentes previstas |
|------|----------------|-------------------|
| 0 | ADI de la FSA, umbral de 70 mg, estado legal en España | FSA (nov 2023), AESAN, ANSM |
| 1 | Cómo presentan otras apps el historial y la exportación; patrón de tooltip accesible | ProjectCBD, Leafly, apps de dosificación; MDN (`popover`, `dialog`) |
| 2 | Titulación clínica real; interacciones CYP450 documentadas | Epidiolex SmPC, revisiones sobre CBD y CYP, ANSM, fichas de interacción |
| 2 | Factores por vía con respaldo | revisiones de biodisponibilidad (oral ~6 %, sublingual, inhalada) |
| 3 | Matemática de comestibles/tópicos y dosis veterinarias | literatura veterinaria (toxicidad en perros), calculadoras de referencia |
| 4 | Consentimiento de notificaciones y persistencia sin backend | MDN Notifications API, limitaciones de `localStorage` en iOS |

**Regla:** cualquier constante nueva entra con su fuente en un comentario. Si no hay
fuente, no entra (o entra como texto cualitativo, nunca como número).

---

## II.10 Riesgos y decisiones pendientes

| Riesgo | Impacto | Mitigación |
|--------|---------|-----------|
| Deriva a "consejo médico" | Alto | F01 y F10; lenguaje orientativo, nunca imperativo |
| `localStorage` borrado por el navegador | Medio | Aviso en el historial y en el diario; exportar (F06) como respaldo |
| El archivo crece sin control | Medio | **Decidido (2026-12-02): monolítico.** Se mantiene un único HTML aunque llegue a 200 KB |
| Recordatorios que no suenan (iOS, pestaña cerrada) | Alto | F18 debe declarar su límite en pantalla, no prometer lo que no puede |
| Datos de salud en el dispositivo | Medio | Todo local, sin red; botón de borrado explícito con confirmación |
| F15 mascotas con dosis peligrosas | **Alto** | Factores conservadores, aviso de "consultar al veterinario" bloqueante, nunca dosis altas |

**Decisiones pendientes de tu parte:**

1. ¿Se menciona pediatría en la app (y con qué fuente) o se elimina esa línea? — **resuelta**:
   dato real de la FSA, sin ADI pediátrica.
2. ¿Idioma único castellano, o se prepara el texto para traducir más adelante?
3. ¿El diario debe permitir **borrar** entradas? — **resuelta**: borrado manual con confirmación.
4. ¿Recordatorios? — **resuelta**: aviso honesto del límite.
5. **¿Adoptamos el modelo de factores sublingual 1,0 · oral 1,3 · vapeo 0,25?** — **resuelta**:
   aplicado en `v261202-0015`.
6. **¿La cifra principal pasa a ser "por toma" en lugar de "por día"?** — **resuelta**:
   aplicado en `v261202-0015`.
7. **¿Cómo se comunica la ADI?** — **resuelta** en `v261202-0018`: referencia fija bajo la cifra
   y aviso único en el umbral de interacciones.
8. **¿Monolítico o varios ficheros?** — **resuelta**: monolítico.
9. **¿Control de versiones?** — **resuelta**: git inicializado, raíz con un solo HTML.

---

## II.11 Propuesta de arranque (histórica, ya ejecutada)

Se arrancó por la **Fase 0 + F01**, y fue la decisión correcta: la Fase 0 no añadía nada
visible, pero evitó construir diecisiete funcionalidades sobre arena, y F01 era la única cuya
ausencia podía tener consecuencias reales (el aviso legal vivía en un párrafo pequeño al final,
por debajo de los resultados).

Lo que se entregó entonces: copia `_pre-F00`, separación datos / cálculo / render sin cambio de
comportamiento, auditoría del texto clínico con las fuentes de §II.9, banner de edad y aviso
legal persistente en la cabecera, `CHANGELOG.md` y el ciclo de revisión de §II.8 hasta dos
pasadas limpias.

---

# ANEXO — Propuestas originales

La lista que originó todo esto, sin editar, antes de clasificarla por esfuerzo y utilidad
(§II.3 y §II.4). Se conserva para no perder el punto de partida: quince propuestas de las que
se han cerrado doce, más dos que no estaban (F00 y F12).

Basándome en las calculadoras y apps de referencia que ya existen en el mercado, he preparado una lista de funcionalidades que podrían aportar un valor real a tu herramienta. Las he agrupado en bloques para que sea más fácil decidir.

### 📊 Seguimiento y Registro Personal
*   **Diario de consumo y síntomas**: un registro donde anotes la dosis, la hora y cómo te has sentido (escala de dolor, ansiedad, sueño). Con el tiempo, la app podría mostrar patrones o estadísticas simples.
*   **Historial de cálculos**: guardar los últimos resultados para no tener que reintroducir todos los datos cada vez que quieras consultar una dosis anterior.
*   **Recordatorios inteligentes**: notificaciones o alarmas para no olvidar las tomas (mañana, tarde, noche), algo muy útil para mantener la constancia que el CBD requiere.

### ⚙️ Personalización Avanzada del Cálculo
*   **Ajuste por experiencia previa**: preguntar si es tu primera vez con CBD o si ya tienes tolerancia. Las calculadoras más avanzadas usan esto para ajustar la dosis inicial (los principiantes suelen necesitar dosis más bajas).
*   **Pauta de titulación (ajuste gradual)**: en lugar de dar solo una cifra final, mostrar un plan de inicio y aumento progresivo (ej. "empieza con X mg, aumenta Y mg cada Z días hasta llegar a tu objetivo"), que es la práctica clínica recomendada.
*   **Objetivos de bienestar específicos**: además de la dolencia, poder seleccionar el objetivo (ej. "descanso nocturno", "enfoque diurno", "alivio rápido") para matizar la recomendación de horario y dosis.

### 🩺 Seguridad y Contexto Clínico
*   **Verificador de interacciones medicamentosas**: una casilla o lista para marcar si tomas medicamentos (anticoagulantes, antiepilépticos, antidepresivos, etc.). Si hay riesgo, la app mostraría una alerta destacada.
*   **Guía de biodisponibilidad y tiempos**: explicar que el efecto sublingual tarda unos 15-30 min, el oral 1-2 h, y que la biodisponibilidad oral es mucho menor. Esto ayuda a gestionar expectativas y a entender por qué las dosis varían tanto según la vía.
*   **Aviso legal y de edad más visible**: un descargo de responsabilidad más prominente, no solo al final, recordando que no sustituye el consejo médico.

### 🧴 Ampliación de Formatos y Usuarios
*   **Calculadora para mascotas (perros y gatos)**: un modo separado para calcular dosis para animales, con pesos y factores de sensibilidad diferentes. Es una función que ya ofrecen algunas apps.
*   **Calculadora de comestibles y recetas**: un modo para infusiones, aceites de cocina o repostería, donde el usuario introduce los gramos de CBD y las porciones totales para obtener los mg por ración.
*   **Calculadora de tópicos (cremas, bálsamos)**: similar a la anterior, pero para calcular la concentración final al mezclar CBD con una base (crema, aceite portador).
*   **Selección de "espectro" (Full/Broad/Isolate)**: preguntar si el producto es de espectro completo, amplio o aislado. Esto puede influir en la dosis percibida debido al "efecto séquito".

### 🎨 Interfaz y Utilidades
*   **Conversor de gotas ↔ mililitros ↔ miligramos**: una herramienta rápida para traducir entre las tres unidades más comunes, ya que no todos los cuentagotas son iguales.
*   **Exportar o compartir el plan**: un botón para generar un resumen en PDF o texto con tu dosis y pauta, útil para llevar al médico o para tu propio registro.
*   **Modo "aprendizaje" o tooltips**: pequeñas ventanas emergentes que expliquen términos como "biodisponibilidad", "titulación" o "efecto de primer paso" al pasar el ratón, para que la herramienta sea también educativa.

---

*Última actualización: 2026-12-09. Repositorio preparado y con dos commits locales, pendiente
de publicar en GitHub (§0). Fases 0, 1 y 2 cerradas; lo siguiente es **F12** (shell de
pestañas), bloqueado por las dos decisiones de §I.8.*
