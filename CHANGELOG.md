# CHANGELOG — Calculadora de CBD

Formato: una entrada por versión publicada. La entrada incluye qué cambia, por qué y
qué fuentes respaldan las cifras nuevas. El historial completo está en git; las entradas
anteriores al repositorio citan las copias de la carpeta `BackUps/` del taller viejo, que ya
no se usa.

---

## v261209-0060 — Calculadora de tópicos (F14)

Segunda herramienta de la pestaña Herramientas: la concentración final de una crema, un bálsamo o
un aceite de masaje, o cuánto CBD hay que echar para llegar a una concentración buscada.

- **Dos sentidos**: «tengo CBD y base, ¿qué concentración sale?» y «quiero esta concentración,
  ¿cuánto CBD echo?».
- **Base en ml o en g**, porque un aceite se mide en volumen y una crema en peso. La salida es
  `mg/ml` o `mg/g`; el **% p/p solo con gramos**, que es cuando la cuenta es exacta (1000 mg en
  100 g = 1 %). En mililitros haría falta la densidad de esa base concreta y suponerla sería
  inventar.
- **Aplicaciones por bote**: con la cantidad por aplicación (opcional) da los mg por aplicación y
  cuántas salen del envase. Sin ese dato no se inventa una aplicación estándar.
- **Sin comparación con la ADI ni con la dosis oral**: la ingesta diaria de referencia es para lo
  que se traga, y por la piel el CBD pasa muy poco a la sangre (Millar et al. 2018). El aviso lo
  dice: sirve para la zona donde se aplica, no para efectos generales.
- Rejilla propia de dos o tres columnas (`#topicos .u-grid`): con cinco campos y etiquetas largas,
  las cuatro columnas del grid general se apretaban y truncaban el selector.

### Verificación

- **532 aserciones**, 0 fallos. Dieciocho nuevas: los dos modos, ml y g, `% p/p` con gramos y su
  ausencia con mililitros, aplicaciones por bote y aplicación mayor que el bote, divisor cero,
  campos ocultos al cambiar de modo, y que no toca la dosis calculada.
- **Visto:** capturas de Brave headless del bloque abierto; la rejilla cae en tres columnas
  alineadas y el selector ya no se corta.

### Archivos

- `calculadora_cbd.html`
- `tests/run.js`
- `PLAN.md`
- `README.md`
- `README_ES.md`

---

## v261209-0059 — Calculadora de comestibles y recetas (F13)

La primera herramienta de la pestaña Herramientas reparte el CBD de una tanda —infusión, aceite de
cocina, repostería— entre sus raciones.

- **Dos formas de meter el CBD**: los miligramos de la tanda, o mililitros de aceite/tintura con
  su concentración (`10 %` o `100 mg/ml`, con el mismo lector que el resto de la app).
- **Salida**: mg por ración y mg totales, con el contador del bloque resumiéndolo.
- **Se compara con lo que ya sabes**: si hay un cálculo hecho, dice a cuántas raciones equivale
  su dosis por toma, o avisa de que una ración la supera. Y con el peso del formulario, avisa si
  una ración al día pasa la ingesta diaria de referencia de la FSA —referencia, no techo—.
- **Lo que no hace, y lo dice**: no estima la descarboxilación del cogollo ni las mermas por
  calor o manipulación. Es una división, no un modelo; un factor inventado ahí se convierte en
  una dosis inventada.
- **No hereda `#concentracion`** del formulario como sí hace el conversor: con la vía «comida»
  ese campo son mg por porción, y confundirlos daría una cifra falsa.

### Verificación

- **514 aserciones**, 0 fallos. Diecisiete nuevas: reparto entero y con decimales, los dos modos,
  `%` y `mg/ml` equivalentes, cero raciones sin división por cero, el aviso de la ADI a 70 kg
  (10,5 mg/día), las dos ramas de la comparación con la dosis calculada, que no la toca, y que
  el reparto se refresca solo al recalcular con otro peso.
- **Visto:** captura de Brave headless con el bloque abierto en su pestaña; la rejilla cae en tres
  columnas y no desborda.

### Archivos

- `calculadora_cbd.html`
- `tests/run.js`
- `PLAN.md`
- `README.md`
- `README_ES.md`

---

## v261209-0058 — Shell de pestañas: Calculadora y Herramientas

F12. La página deja de ser un formulario largo y pasa a tener dos pestañas, que es el sitio donde
entrarán comestibles, tópicos, mascotas, diario y recordatorios.

- **Dos pestañas siempre visibles**, no solo cuando la segunda tenga contenido: son la
  navegación de la app, no un extra. Calculadora lleva el formulario, el resultado y el
  historial; Herramientas empieza con el conversor de unidades.
- **Accesibilidad de manual**: `role="tab"`/`tabpanel`, `aria-selected` y `aria-controls`
  sincronizados, una sola pestaña en el orden de tabulación y flechas izquierda/derecha, Inicio
  y Fin para moverse. La activa se recuerda en `cbdPestana`.
- **La barra de perfiles vive dentro de Calculadora** (es cosa del cálculo); el aviso legal, el
  descargo y el pie quedan fuera de las dos pestañas y se ven siempre.
- **Tokens nuevos** `--space-*` y `--font-*`. Se usan en lo nuevo y en lo que se toca; el resto
  del CSS se migra en las fases siguientes, no de golpe.
- **La trampa de impresión**: el panel inactivo se oculta con `hidden` y en papel no hay nada que
  pulsar. `@media print` fuerza `display:block` en los paneles ocultos y esconde la barra. Sin
  eso, imprimir desde Herramientas daba una hoja en blanco.

### Verificación

- **497 aserciones**, 0 fallos. Diecisiete nuevas sobre el shell (roles, paneles, teclado, tokens
  y regla de impresión) y dos más que arrancan una instancia con `cbdPestana` guardada y
  comprueban que abre en Herramientas con la calculadora intacta detrás.
- **Visto, no supuesto:** capturas de Brave headless de las dos pestañas y PDF de impresión
  estando en Herramientas. El documento sale con cabecera y sin hoja en blanco; el conversor
  sigue funcionando oculto, como ya comprobaba la prueba de F05.

### Archivos

- `calculadora_cbd.html`
- `tests/run.js`
- `PLAN.md`
- `README.md`
- `README_ES.md`

---

## v261209-0057 — El título de la pestaña deja de mentir

El `<title>` se quedó congelado en `v261202-0017` mientras la app iba por la 0056: la pestaña del
navegador anunciaba una versión que ya no era. El pie sí estaba bien porque se rellena en
ejecución.

- El título se compone ahora en `initAcerca()` a partir de `APP_VERSION`, igual que el pie y la
  Ayuda. No hay un segundo sitio donde la versión pueda quedarse atrás.
- El literal del HTML se corrige también: sirve de respaldo cuando JavaScript no llega a correr.

### Verificación

- **478 aserciones**, 0 fallos. La que comprobaba un patrón `v261202-00\d\d` pasa a exigir el
  formato `vYYMMDD-NNNN` y que el título sea exactamente el de `APP_VERSION`.

### Archivos

- `calculadora_cbd.html`
- `tests/run.js`

---

## v261209-0056 — El aviso de actualizaciones, en su sección; la guía impresa, sin «Acerca de»

Dos cosas que no se veían hasta probarlas.

- En **Ajustes**, la respuesta de «Buscar actualizaciones» salía en la sección de Datos, entre
  exportar e importar. Ahora tiene su propio aviso bajo los botones de Actualizaciones; el de
  Datos sigue para lo suyo y no se toca.
- La **hoja informativa** ya no clona el bloque «Acerca de»: era el que dejaba una línea suelta y
  gastaba una hoja casi vacía. La atribución pasa a una línea bajo el título de la guía, que no
  puede quedar huérfana. La Ayuda en pantalla lo conserva tal cual.
- La guía termina sin margen colgando: un margen que no cabe es una página en blanco asegurada.

### Verificación

- **477 aserciones**, 0 fallos. Una comprueba que el aviso de actualizaciones no escribe en la
  sección de Datos; otra, que el bloque «Acerca de» no llega a la hoja impresa.
- **Medido, no supuesto:** impresión a PDF con Brave a zoom 0,60–1,00. El caso que dejaba una
  cuarta hoja con dos líneas pasa a tres páginas; en los demás no aparece hoja vacía.

### Archivos

- `calculadora_cbd.html`

---

## v261209-0055 — La guía impresa no gasta una hoja por la atribución

La sección «Acerca de» que entró en la 0054 cabía justa: en la hoja informativa saltaba a página
nueva y se llevaba un folio entero para dos líneas.

- El bloque pasa a **un solo párrafo compacto**, y el aviso de herramienta informativa va dentro.
- El enlace al repositorio **se lee como su URL** (`github.com/carlymx/calculadora-cbd`): en
  papel, «el repositorio de GitHub» no lleva a ninguna parte.
- **La última sección de la guía puede partirse** (`page-break-inside: auto`, `orphans`/`widows`
  de 2): si no cabe entera, usa el hueco que quede en vez de abrir una página nueva. El resto de
  secciones sigue sin partirse.

### Verificación

- **477 aserciones**, 0 fallos. Dos nuevas: que el texto del enlace es la URL y que existe la
  regla de impresión de la última sección.
- jsdom no aplica CSS de impresión: la maquetación se revisa en la vista previa antes de publicar.

### Archivos

- `calculadora_cbd.html`

---

## v261209-0054 — Pie con licencia, «Acerca de» en la ayuda y actualizaciones según el origen

Faltaba decir de quién es esto y dónde está, y el botón de actualizaciones trataba igual una
copia local que la publicada.

- **Pie de página** con versión, © 2026, licencia MIT y enlace al repositorio. Se oculta al
  imprimir: la hoja ya lleva su propio pie.
- La **ayuda** cierra con un apartado «Acerca de» (versión, autor, licencia, repositorio). Sale
  también en la hoja informativa impresa, que es donde interesa la atribución en papel.
- **Ajustes detecta de dónde se sirve la copia** mirando solo la URL, sin tocar la red:
  oficial (`carlymx.github.io/calculadora-cbd`), local (`file://`) u otro sitio. Cada caso
  explica su situación y cambia lo que ofrece:
  - oficial: descarga del mismo archivo para usarlo sin conexión;
  - local: enlace a la última publicada;
  - otro sitio: aviso de que no es la copia oficial y que debe actualizarla quien la sirva.
- Al comprobar, si hay una versión más nueva se ofrece la descarga; si la copia servida es
  antigua, el mensaje señala al administrador en vez de fingir que el usuario puede arreglarlo.
- El botón sigue siendo la **única** consulta de red, y solo al pulsarlo.

### Verificación

- **475 aserciones**, 0 fallos. Tres cubren la detección de origen con URLs simuladas; el resto,
  el pie, la atribución de la ayuda y los tres desenlaces de la comprobación.

### Archivos

- `calculadora_cbd.html`

---

## v261209-0053 — La comprobación de versiones lee de la API, no del CDN

Al publicar la 0052 quedó a la vista un fallo del método, no del código: `raw.githubusercontent.com`
sirve la copia anterior durante unos minutos tras el push, así que una versión recién publicada
se habría anunciado como «anterior a la tuya».

- La URL pasa a la API de contenidos (`/contents/calculadora_cbd.html?ref=main`) con
  `Accept: application/vnd.github.raw`, que responde el fichero tal cual y con caché de 60 s.
- Misma lectura del `APP_VERSION`, mismos tres casos y mismo aviso sin red.
- Límite conocido: sin token, la API admite 60 consultas por hora e IP; si se agota, el botón
  dice que no pudo comprobar, que es la verdad.

### Verificación

- **464 aserciones**, 0 fallos.
- Comprobado contra el repositorio real: la API devuelve el `APP_VERSION` de `main` sin esperar
  al CDN; `raw` seguía sirviendo la 0051 cuando Pages ya daba la 0052.

### Archivos

- `calculadora_cbd.html`

---

## v261209-0052 — «Buscar actualizaciones» deja de ser un botón mudo

El repositorio ya está publicado, así que el botón de Ajustes hace lo que promete: al pulsarlo
—y solo al pulsarlo— pide el HTML publicado y compara su `APP_VERSION` con el de la copia que
tienes abierta.

- Lee el `APP_VERSION` del fichero publicado en `raw.githubusercontent.com`, no de un fichero
  de versión aparte: no puede desincronizarse.
- Tres respuestas: misma versión, una más nueva (avisa de recargar, sin perder datos) y una
  publicada más antigua que la tuya.
- Sin `fetch` o sin red lo dice y no finge. El resto de la app sigue sin tocar la red.

### Fuentes

Ninguna cifra clínica nueva. El formato `vYYMMDD-NNNN` es comparable como cadena: misma
longitud y orden lexicográfico igual al cronológico.

### Verificación

- **464 aserciones**, 0 fallos. Tres simulan `fetch` para cubrir «más nueva», «la misma» y
  «sin red»; la cuarta comprueba que al pulsar se anuncia la búsqueda.

### Archivos

- `calculadora_cbd.html`

---

## v261209-0051 — Letra más grande en las dos hojas

La guía cabía en dos páginas con media de sobra, y la ficha del plan tenía espacio de resto.

- **Guía**: 11 pt con interlineado 1,45 (antes 9,5 / 1,4) y 5 mm entre capítulos.
- **Ficha del plan**: 11 pt de base (antes 10); cifra principal de 30 a 40 pt; unidad, subtítulo
  y «Para:» más grandes; tablas a 10 pt; tarjetas de toma a 15 pt; notas y pie también suben.
- Glosario a 10 pt.

### Verificación

- **461 aserciones**, 0 fallos. Los tests no miden tipografía: el ajuste fino se ve en la
  previsualización de impresión.

### Archivos

- `calculadora_CBD_v261209-0051.html`
- `BackUps/calculadora_CBD_v261209-0050_pre-tipografia.html`

---

## v261209-0050 — El glosario del papel, en una línea por término

- En la **hoja de impresión**, el glosario deja de ser una lista de definiciones y pasa a
  `TÉRMINO: definición`, una entrada compacta por término. En pantalla, la Ayuda sigue igual.
- Se aplica solo al clon que se manda a papel: el `dl` de la Ayuda no se toca.

### Corrección

En `v0049` propuse «quitar el glosario para ganar una página». **Me equivoqué al estimar su
tamaño**: el glosario tiene **cinco términos**, no veinte. Aplastarlo ahorra un puñado de líneas,
no una página. Si hay que recortar de verdad, el volumen está en los ocho capítulos de texto, no
en el glosario.

### Verificación

- **461 aserciones**, 0 fallos. El bloque 44 comprueba que en la hoja no queda ningún `dl` y que
  cada entrada tiene la forma `Término: definición`.

### Archivos

- `calculadora_CBD_v261209-0050.html`
- `BackUps/calculadora_CBD_v261209-0049_pre-glosario.html`

---

## v261209-0049 — La guía, más compacta

El capítulo 9 caía solo en una tercera página y entre el 4 y el 5 quedaba un hueco grande, porque
el 5 no cabía y se iba entero a la siguiente.

- **Relleno de la hoja**: 14 mm arriba y 9 abajo (antes 16 y 14).
- **Entre capítulos**: 3,5 mm (antes 7), que era lo que empujaba el 5 fuera de la página.
- **Cuerpo de la guía**: 9,5 pt con interlineado 1,4 (antes 10 pt y 1,5); títulos y recuadros con
  menos aire alrededor.

### Lo que no puedo prometer

**No sé cuántas páginas salen.** jsdom no maqueta: no hay forma de contar páginas desde aquí.
La cuenta a mano dice que 1 600 palabras a 9,5 pt ocupan unas 2,3 páginas, así que puede seguir
saliendo en tres. Si es así, la palanca que queda es el contenido, no el espacio:

- **Quitar el glosario** de la hoja de papel (sigue completo en la Ayuda de la app) y dejarlo
  citado en el pie. Es la sección más larga y la más prescindible fuera de pantalla.
- Bajar a 9 pt, que ya empieza a notarse.

### Verificación

- **459 aserciones**, 0 fallos.

### Archivos

- `calculadora_CBD_v261209-0049.html`
- `BackUps/calculadora_CBD_v261209-0048_pre-dos-paginas.html`

---

## v261209-0048 — Márgenes por relleno, no por `@page`

Los márgenes seguían sin verse. `@page` depende del ajuste **«Márgenes» del diálogo de
impresión**: si está en «Ninguno», el navegador lo ignora por completo. Se abandona esa vía.

### Cambiado

- **`#planImpreso { padding: 16mm 12mm 14mm }`**. El relleno horizontal se aplica a **todas**
  las páginas, no solo a la primera.
- **La guía se agrupa por secciones** (`.doc-cap`, nueve bloques). Cada uno no se parte
  (`page-break-inside: avoid`) y los siguientes llevan 7 mm arriba: así las páginas segunda y
  siguientes tampoco empiezan pegadas al borde, que es lo que el relleno del contenedor no
  puede resolver.
- Fuera la regla `@page`.

### Por qué se cambia de técnica

Tres intentos: relleno (solo la primera página), `@page` anidado (ignorado), `@page` en el nivel
superior (ignorado también si el diálogo pone márgenes a cero). El relleno es lo único que no
depende de una preferencia del usuario.

### Verificación

- **459 aserciones**, 0 fallos. Se comprueba el relleno de la hoja, la ausencia de `@page` y que
  la guía queda en nueve bloques que no se parten.

### Archivos

- `calculadora_CBD_v261209-0048.html`
- `BackUps/calculadora_CBD_v261209-0047_pre-padding.html`

---

## v261209-0047 — `@page` al nivel superior y más aire

- **`@page` sale de dentro del bloque de impresión.** Anidado ahí, Chrome lo ignora: por eso al
  quitar el relleno del contenedor desaparecieron **todos** los márgenes. Ahora está en el nivel
  superior, que es donde hay que ponerlo.
- **Márgenes más generosos**: 26 mm arriba, 18 a los lados y 22 abajo, en todas las hojas.
- Test nuevo: además de las medidas, comprueba que `@page` está **antes** del bloque de
  impresión. Si alguien lo vuelve a anidar, salta.

### Nota

El comentario que explica esto decía literalmente `@media print`, y eso rompió dos aserciones que
localizaban el bloque partiendo por esa cadena. Reescrito sin la cadena; la trampa queda anotada
en `CONTEXTO.md`.

### Verificación

- **458 aserciones**, 0 fallos.

### Archivos

- `calculadora_CBD_v261209-0047.html`
- `BackUps/calculadora_CBD_v261209-0046_pre-page.html`

---

## v261209-0046 — Márgenes de página de verdad

- **`@page { margin: 22mm 15mm 18mm }`**, que se aplica a **todas** las hojas. Antes el aire
  venía del relleno del contenedor, y eso solo afecta a la primera página: la segunda en
  adelante de la guía empezaba pegada al borde superior.
- Se quita ese relleno para no sumar dos márgenes en la primera hoja.
- La comprobación cambió: ya no busca un `padding` en el contenedor, sino la regla `@page` con
  sus medidas.

### Corrección de una nota mía

En `v0041` anoté que «`@page` rompe el analizador de CSS de jsdom». **Era falso**: el error
venía de una llave `}` de más que dejé al recortar el bloque. Al volver a probarlo con las
llaves equilibradas, `@page` parsea sin problema. Queda corregido también en `CONTEXTO.md`,
que es el documento que se lee al retomar.

### Verificación

- **457 aserciones**, 0 fallos.

### Archivos

- `calculadora_CBD_v261209-0046.html`
- `BackUps/calculadora_CBD_v261209-0045_pre-margen-sup.html`

---

## v261209-0045 — Hoja informativa opcional para el cliente

Junto a «Imprimir / PDF» hay una casilla: **«Incluir información sobre el CBD»**, desmarcada
por defecto. Al imprimir con ella marcada, el documento lleva detrás la guía de la Ayuda.

### Añadido

- **Casilla `planIncluirGuia`** en las acciones del plan. Cambiarla rehace la hoja sin
  recalcular.
- **Hoja «Sobre el CBD»** con las nueve secciones de la guía (qué es, evidencia, el umbral de la
  FSA, precauciones, interacciones, vías, legalidad en España, glosario y aviso final), unas
  1 600 palabras, tres páginas largas.
- Empieza en **página nueva**; los recuadros de la guía pasan a borde lateral sin fondo, que las
  impresoras recortan.

### Decisiones

- **Se clona la guía de Ayuda, no se escribe un resumen.** Una sola fuente: si se corrige la
  guía, la hoja cambia sola. Un resumen paralelo habría acabado diciendo otra cosa.
- **Solo afecta al papel.** El texto que se copia y se pega no cambia: la guía es para leer, no
  para mandar por mensaje.
- **No se recuerda entre sesiones**: cada impresión es una decisión.

### Verificación

- **457 aserciones**, 0 fallos. Bloque 44 (9): desmarcada por defecto, aparece y desaparece,
  nueve secciones, es la misma guía, no contamina el texto y sobrevive al recálculo.

### Archivos

- `calculadora_CBD_v261209-0045.html`
- `BackUps/calculadora_CBD_v261209-0044_pre-guia.html`

---

## v261209-0044 — Las notas van siempre en la hoja

- **«Notas y precauciones» deja de depender de la experiencia**: alergias posibles, niños,
  embarazo y lactancia, somnolencia al conducir y el párrafo legal aparecen en todas las hojas.
  Servían también a quien repite, y no estorban.
- El título pierde «para quien empieza», que ya no describía a quién va dirigido.

### Verificación

- **448 aserciones**, 0 fallos. El bloque 43 comprueba que las notas siguen ahí con experiencia
  «habitual», no solo con «nunca».

### Archivos

- `calculadora_CBD_v261209-0044.html`
- `BackUps/calculadora_CBD_v261209-0043_pre-notas-siempre.html`

---

## v261209-0043 — El nombre del cliente y las notas de quien empieza

### Añadido

- **«Para quién es»**, campo opcional que solo aparece en modo mostrador. Se guarda con la
  consulta y sale en tres sitios: la fila del historial (`👤 Marta`), la hoja impresa
  (`Para: Marta`) y el plan de texto (`Cliente`).
- **«Notas para quien empieza»** en la hoja, cuando la experiencia es «nunca lo he tomado»:
  alergias posibles, fuera del alcance de los niños, embarazo y lactancia, somnolencia al
  conducir y un párrafo legal sobrio.

### Decisiones

- **El nombre solo se recoge en mostrador.** Fuera del mostrador el campo está oculto y
  `leerEntrada` devuelve vacío aunque tenga algo escrito: un nombre de cliente no debe acabar en
  el historial de un perfil personal.
- **Nada de beneficios.** La hoja no los enumera ni los insinúa. En la UE el CBD no puede
  anunciarse con propiedades terapéuticas, y en España esa restricción se aplica con frecuencia:
  la hoja es un cálculo, no publicidad.
- El nombre entra en la **firma del historial**: dos consultas iguales para clientes distintos
  son dos registros.

### Verificación

- **448 aserciones**, 0 fallos. Bloque 43 (14): visibilidad del campo por perfil, nombre
  recortado, su presencia en historial, hoja y texto, las notas con «nunca» y su ausencia con
  experiencia, y que fuera de mostrador el nombre no se recoge.

### Archivos

- `calculadora_CBD_v261209-0043.html`
- `BackUps/calculadora_CBD_v261209-0042_pre-cliente.html`

---

## v261209-0042 — Aire en la hoja y fuera la barra de perfiles

### Corregido

- **La barra de perfiles se imprimía.** No estaba en la lista de elementos ocultos, así que el
  selector, «Nuevo», «Editar» y el aviso del mostrador salían en el papel. Ahora se ocultan,
  junto con cualquier modal que estuviera abierto.
- **Márgenes de la hoja**: relleno de 10 mm arriba, 8 a los lados y 14 abajo sobre el
  contenedor del plan. Sin `@page` —que jsdom no traga—, es lo que garantiza aire aunque el
  navegador imprima al ras.
- **La cifra y su subtítulo, centrados.**

### Verificación

- **434 aserciones**, 0 fallos. Dos nuevas leen el CSS de impresión y comprueban que
  `#perfilBarra` desaparece y que el contenedor lleva márgenes; jsdom no puede medir la hoja,
  pero sí leer las reglas.

### Archivos

- `calculadora_CBD_v261209-0042.html`
- `BackUps/calculadora_CBD_v261209-0041_pre-margenes.html`

---

## v261209-0041 — Hoja impresa maquetada, y se imprime en mostrador

### Cambiado

- **El PDF deja de ser texto monoespaciado.** La hoja se genera como documento: cabecera con
  marca, fecha y versión; cifra principal grande; tarjetas de toma; plan de subida con sus dos
  pasos; tablas de concentraciones, datos y referencias; lista de avisos; pie con fuentes.
  Colores fijos —nada de tema oscuro en papel— y sin fondos, que las impresoras recortan.
- **En modo mostrador se puede imprimir.** Es el documento que se le da al cliente: el bloque
  y el botón de imprimir siguen a la vista, y `Ctrl+P` prepara la hoja. **Copiar y descargar
  siguen ocultos**: son formas de sacar un archivo, no de entregar un papel.
- El texto de la vista previa **no cambia**: sigue siendo lo que se copia y se pega. Son dos
  presentaciones del mismo cálculo.

### Corregido

- Un `}` sobrante al sustituir el bloque de impresión invalidaba **toda** la hoja de estilos.
  Lo detectó la aserción «sin errores de script» del bloque 1, que escucha los errores de jsdom:
  `Could not parse CSS stylesheet`. Sin ese test habría pasado desapercibido hasta abrirlo.
- `@page` tampoco lo soporta el analizador de jsdom; los márgenes quedan a cargo del navegador.

### Verificación

- **432 aserciones**, 0 fallos. Bloque 42 (12): que la hoja es un documento y no un `<pre>`,
  sus secciones, las tarjetas, los pasos, las tablas, el producto, el aviso de THC, el pie y que
  en mostrador se sigue generando.

### Archivos

- `calculadora_CBD_v261209-0041.html`
- `BackUps/calculadora_CBD_v261209-0040_pre-impresion.html`

---

## v261209-0040 — Reproducir un cálculo del historial

Cada línea del historial gana un `↺` que devuelve esa configuración al formulario y recalcula.

### Añadido

- **Botón «reproducir»** en cada entrada, con etiqueta accesible («Reproducir en la calculadora
  el cálculo de …»).
- Restaura edad, peso, vía, condición, gravedad, objetivo, experiencia, espectro, la lista de
  concentraciones y las casillas de interacción. Después calcula: el resultado aparece solo.
- **Las entradas anteriores a `v0036` se traducen**: entonces «mantenimiento» era el reparto de
  dos tomas; hoy ese identificador es el de tres. Al reproducir se usa «Mañana y noche» para
  que el resultado sea el que la fila muestra.

### Detalles

- La vía se escribe **antes** que la concentración: cambiarla puede vaciar el campo si el
  formato no encaja, y la concentración se restauraría vacía.
- Las concentraciones se reconstruyen a partir de las medidas guardadas (`5, 10`), no del
  porcentaje redondeado.

### Verificación

- **419 aserciones**, 0 fallos. Bloque 41 (9): el botón, los datos restaurados, el recálculo,
  la lista de concentraciones, la interacción desmarcada y una entrada antigua con `motor: 1`.

### Archivos

- `calculadora_CBD_v261209-0040.html`
- `BackUps/calculadora_CBD_v261209-0039_pre-reproducir.html`

---

## v261209-0039 — F11: tipo de producto

La última pieza del motor v2. El selector de espectro **no toca los miligramos**: cambia lo que
puedes esperar y qué hay que vigilar.

### Añadido

- **`Tipo de producto`** en el formulario: no lo sé / aislado / espectro amplio / espectro
  completo.
- **Un aviso por tipo** bajo los resultados:
  - *Completo* → alerta con el componente que ya usan las interacciones: lleva THC, puede
    acumularse, puede dar positivo en controles de trabajo o conducción, no es apto para menores.
  - *Amplio* → menos riesgo, pero «sin THC» no siempre se verifica: pide COA.
  - *Aislado* → dosis conocida y sin THC, a cambio de perder el resto de cannabinoides; el
    «efecto séquito» no está demostrado en ensayos.
  - *No lo sé* → cómo leer la etiqueta y qué es un COA.
- **El plan exportado** añade la línea `Producto` y, con espectro completo, un aviso en `AVISOS`.

### Decisiones

- **No hay factor de dosis por espectro.** La evidencia del «efecto séquito» es preclínica y no
  permite cuantificar cuánto cambia: aplicar un coeficiente inventado sería peor que no
  aplicarlo. Un test comprueba que la cifra no se mueve al cambiar de espectro.
- **El valor por defecto es «no lo sé»**, que es la verdad para la mayoría y la única respuesta
  que no inventa.
- **El espectro entra en la firma del historial**: dos cálculos iguales con distinto producto
  producen avisos distintos.

### Verificación

- **410 aserciones**, 0 fallos. Bloque 40 (9): los cuatro avisos, que la alerta de THC usa el
  componente común, que la dosis no cambia y que el plan guarda el producto.

### Archivos

- `calculadora_CBD_v261209-0039.html`
- `BackUps/calculadora_CBD_v261209-0038_pre-F11.html`

---

## v261209-0038 — F07 y F09: experiencia previa y plan de subida

Hasta ahora la app daba una cifra y confiaba en que el usuario supiera que hay que empezar por
debajo. Ahora lo dice con números.

### Añadido

- **`Experiencia con CBD`** en el formulario, junto a la gravedad:
  - *Nunca lo he tomado* → la primera semana, la mitad.
  - *Alguna vez, sin pauta* → tres cuartos.
  - *Lo tomo habitualmente* → sin rampa.
- **Bloque «Plan de subida»** en los resultados: días 1–7 a la dosis de inicio, desde el día 8
  el objetivo, con el aviso de bajar si aparecen molestias.
- **La cabecera lo resume**: «en 3 tomas de 11.7 mg · empieza por 17.5 mg/día».
- **El plan exportado** lleva las mismas cifras en su sección «Cómo empezar».

### Decisiones

- **La cifra grande sigue siendo el objetivo**, no la dosis de inicio. Es lo que el usuario va a
  tomar de forma estable, y el plan ya dice por dónde se empieza. Cambiar el número grande a la
  mitad haría que el documento exportado y la referencia de la FSA dejaran de hablar del mismo
  número.
- **La rampa no toca el cálculo**: no altera la dosis objetivo, los avisos de interacción ni el
  umbral de 70 mg. Solo cambia el punto de partida.
- **La cadencia es semanal** y se dice de dónde viene: el etiquetado de Epidiolex sube la dosis
  por semanas. El 50 % inicial es convención de práctica, **no** un resultado de ensayo con
  productos de venta libre, y así consta en pantalla y en el código.
- **Se ve también en modo mostrador**: es justo lo que se le dice a un cliente.
- **La experiencia entra en la firma del historial**: dos cálculos iguales con distinto punto de
  partida son dos planes, no una repetición.

### Detalle de redondeo

La dosis de inicio se redondea sobre el total, no sobre la toma: «la mitad de 35.0» tiene que ser
17.5 y no un 17.6 que descoloca a quien divide a mano. Por toma se muestra el cociente, así que
8.8 × 2 = 17.6: una décima de desajuste que se prefiere a mentir sobre la mitad.

### Verificación

- **401 aserciones**, 0 fallos. Bloque 39 (12): los tres niveles, el aviso en la cabecera, el
  plan exportado, el registro en el historial y el caso de una sola toma.

### Archivos

- `calculadora_CBD_v261209-0038.html`
- `BackUps/calculadora_CBD_v261204-0037_pre-F07.html`

---

## v261204-0037 — Mantenimiento diario por defecto

- **«Mantenimiento diario (3 tomas)» pasa a ser la primera opción y la que viene seleccionada.**
  Abrir la app y pulsar «Calcular» da ahora el reparto en tres tomas.
- El orden del selector: mantenimiento (3), mañana y noche (2), enfoque (2), descanso (1).
- `MOTOR_ACTUAL` se queda en 2. La app no se ha distribuido, así que no hay historiales
  anteriores que rescatar; el contador seguirá subiendo cuando cambie una fórmula.

### Verificación

- **389 aserciones**, 0 fallos. El bloque 3 comprueba que el valor por defecto del selector es
  mantenimiento y calcula el resto del bloque con un reparto de dos, que es lo que mide.

### Archivos

- `calculadora_CBD_v261204-0037.html`
- `BackUps/calculadora_CBD_v261203-0036_pre-defecto.html`

---

## v261203-0036 — El objetivo trae su reparto

Fuera el selector de tomas. El número de tomas deja de ser un control aparte que podía
contradecir al objetivo: viene dentro de cada opción, a la vista, antes de elegir.

### Cambiado

- **`Objetivo del día` pasa a cuatro opciones, cada una con su reparto:**

  | Opción | Reparto |
  |---|---|
  | Mañana y noche (2 tomas) | mañana y noche · **por defecto** |
  | Mantenimiento diario (3 tomas) | mañana, tarde y noche |
  | Enfoque diurno (2 tomas) | mañana y mediodía |
  | Descanso nocturno (1 toma) | noche |

- **«Mañana y noche» es nueva** y recoge la pauta más habitual —dos tomas separadas unas 12 h—
  que con las tres opciones iniciales se quedaba sin sitio. Es la que aparece seleccionada.
- **«Mantenimiento diario» pasa a tres tomas**, como pediste. Por eso sube `MOTOR_ACTUAL` a 2:
  un documento con `objetivo: 'mantenimiento'` del historial se calculó con dos tomas y ahora
  significaría tres. El registro guarda su motor y su propia salida, así que no se relee mal.
- **Desaparece el ajuste automático de la tercera toma.** Ya no hay nada que ajustar: si quieres
  tres, eliges tres. La nota del hueco sigue avisando cuando la vía no cubre la separación.
- **Desaparece el selector `Tomas al día`**, su lógica (`TOMAS_ELEGIDAS`) y la nota «se añade
  una tercera toma porque esta vía dura poco», que ya no tenía sentido.

### Verificación

- **387 aserciones**, 0 fallos. El bloque 38 comprueba las cuatro etiquetas, el reparto de cada
  una, que no queda selector aparte, que enfoque no incluye la noche y que el historial guarda
  el objetivo usado. La matriz pasa a 1296 combinaciones (cuatro objetivos).

### Archivos

- `calculadora_CBD_v261203-0036.html`
- `BackUps/calculadora_CBD_v261203-0035_pre-objetivos.html`

---

## v261203-0035 — Las notas dicen el reparto que hay, no el de fábrica

El selector de tomas se añadió en `v261203-0034`, pero los textos seguían hablando de «dos
tomas» pasara lo que pasara.

### Corregido

- **La nota del horario se construye con el reparto real**: *«Reparto en tres tomas: mañana,
  tarde y noche»*, *«Reparto en dos tomas: mañana y noche»*, *«Una sola toma: noche»*. Antes
  eran cadenas fijas por objetivo.
- **La pista del objetivo deja de hablar de cantidades.** Explica la intención («busca un nivel
  estable a lo largo del día»), y el número se lee en el selector y en el horario.
- La nota de descanso nocturno ya no sugiere «reparte en dos tomas», que ese objetivo no
  permite: ahora remite a «Mantenimiento diario», que sí está a un clic.

### Detalles

- `sinEmoji()` convierte «🌅 Mañana» en «mañana» antes de meterlo en una frase.
- `unirLista()` compone «mañana, tarde y noche» como se escribe en castellano, no con comas
  sueltas.

### Verificación

- **390 aserciones**, 0 fallos. Comprueba la nota con una, dos y tres tomas, y que la pista del
  objetivo no contiene ninguna cantidad.

### Archivos

- `calculadora_CBD_v261203-0035.html`
- `BackUps/calculadora_CBD_v261203-0034_pre-notas.html`

---

## v261203-0034 — La cifra grande es el total diario, y se eligen las tomas

### Cambiado

- **La cifra principal pasa a ser el total al día.** Debajo, el reparto: *«en 2 tomas de
  17.5 mg»*. Antes el número grande era la dosis por toma y el total quedaba en el subtítulo.
  Con una sola toma, el subtítulo dice *«en una sola toma»*.
- La unidad fija del bloque es ahora `mg de CBD al día`, también para el objetivo nocturno.

### Añadido

- **Selector «Tomas al día»**, con las opciones que contempla el objetivo: una sola para
  descanso nocturno, dos o tres para mantenimiento y enfoque.
- **Con una vía de efecto corto (≤3 h) se propone una tercera toma**, como antes, pero ahora se
  ve y se puede cambiar. Si se baja a dos, la nota del horario avisa del hueco entre tomas.
- La elección **se guarda en el historial** (`entrada.tomas`), no solo el resultado.

### Detalles

- Cambiar de objetivo **reinicia la elección** al reparto por defecto: es una decisión nueva.
  Cambiar de vía la respeta si sigue siendo válida.
- La nota «se añade una tercera toma porque esta vía dura poco» solo aparece cuando de verdad
  es por eso: si alguien elige tres con una vía larga, no se inventa una explicación.

### Corregido

- Al cambiar de vía, el texto de ayuda de la concentración **sobrescribía** el aviso de que
  admite varias separadas por comas, añadido en `v261203-0033`. Ahora lo conserva.

### Verificación

- **386 aserciones**, 0 fallos. Bloque 38 (15): opciones por objetivo, tres tomas con mañana,
  tarde y noche, coherencia del total con el reparto, reinicio al cambiar de objetivo, tercera
  toma propuesta por vía corta, bajada manual a dos con aviso de hueco y registro en el
  historial.

### Archivos

- `calculadora_CBD_v261203-0034.html`
- `BackUps/calculadora_CBD_v261203-0033_pre-tomas.html`

---

## v261203-0033 — Varias concentraciones a la vez

Quien atiende una tienda no siempre sabe qué bote va a vender. Ahora puede ver la misma dosis
traducida a varias concentraciones de golpe, y el perfil decide cuáles.

### Añadido

- **El campo de concentración acepta una lista**: `5, 10, 20`. El resultado muestra una tabla
  con las gotas (o los ml, o las porciones) de cada una.
- **La lista es del perfil**: el personal arranca con `10`; el modo mostrador, con `5, 10, 20`.
  Lo que escribes al calcular queda guardado en ese perfil, y el mostrador recuerda la suya en
  `cbd:conc-mostrador` —una preferencia, nunca datos de salud—.
- **Editable desde Ajustes**, con validación: seis como máximo, sin duplicados, y rechaza lo que
  no es una concentración.
- **Esquema 3**: cada perfil guarda su lista; la migración añade `['10']` a los existentes.

### Detalles

- Las notas de «menos de media gota», «más de 40 gotas» o «menos de una porción» se calculan
  **por fila**, citando la concentración que las provoca.
- La etiqueta se redondea para leerse: `5 % (50 mg/ml)`, no `5.0 % · 50 mg/ml`.
- **La coma separa; el punto decimaliza.** `2,5` se leería como dos concentraciones, así que el
  campo y el panel lo dicen explícitamente.
- El plan exportado lista una línea por concentración.
- Los valores que vienen de la entrada se escapan antes de entrar en el HTML: la concentración
  es texto libre.

### Verificación

- **371 aserciones**, 0 fallos. Bloque 37 (15): tres filas con sus gotas, lista guardada en el
  perfil, duplicados descartados, edición desde Ajustes con rechazo de valores imposibles,
  defectos del mostrador (`5, 10, 20`) y vuelta al perfil con su lista.

### Archivos

- `calculadora_CBD_v261203-0033.html`
- `BackUps/calculadora_CBD_v261203-0032_pre-concentraciones.html`

---

## v261203-0032 — El tema se elige en Ajustes y sigue al sistema

### Cambiado

- **El conmutador claro/oscuro sale de la cabecera** y pasa a un selector dentro de Ajustes, con
  tres opciones: automático, claro y oscuro.
- **El engranaje va a la derecha de Ayuda** y pierde el texto: solo el icono, con `aria-label`
  y `title`.
- **Tema automático por defecto**: se lee la preferencia del sistema y se sigue **en vivo** si
  cambia mientras la app está abierta. Si el navegador no informa —o no hay `matchMedia`—, se
  usa oscuro.
- Volver a «automático» **borra** `cbd-theme` en lugar de dejar un valor fijo: así vuelve a
  mandar el sistema.

### Verificación

- **356 aserciones**, 0 fallos. El bloque 13 comprueba el arranque en oscuro sin información del
  sistema, los tres modos, que claro/oscuro se guardan y que automático borra la clave.

### Archivos

- `calculadora_CBD_v261203-0032.html`
- `BackUps/calculadora_CBD_v261203-0031_pre-tema.html`

---

## v261203-0031 — Panel de ajustes

La rueda dentada del encabezado abre un panel con lo que hasta ahora solo existía en la capa de
datos: exportar, importar, borrar y saber qué versión estás usando.

### Añadido

- **Panel de ajustes** (`⚙️`), con cuatro secciones: datos, borrar, actualizaciones y acerca de.
  - **Exportar todo** → `cbd-datos-AAAAMMDD.json`, con envoltorio y esquema.
  - **Importar** → vista previa antes de tocar nada: *«1 perfil y 12 cálculos. Nuevos aquí: 3 ·
    Ya existentes: 9»*, y luego **fusionar** (por defecto) o **reemplazar** (en dos pasos).
  - **Borrar el historial de este perfil** y **borrar todos los datos**, ambos en dos pasos.
  - **Buscar actualizaciones**: sin repositorio publicado lo dice; no finge ni consulta nada.
  - **Acerca de**: versión, esquema, y un botón para copiarla al portapapeles.
- **`crearModal()`**: la guía y los ajustes comparten ahora un único modal reutilizable (foco,
  `Escape`, clic en el fondo, bloqueo del scroll). Copiar el de ayuda habría duplicado sus fallos.

### Corregido — peligroso

- **Una confirmación a medias sobrevivía al cierre.** Pulsar «Borrar todos los datos» una vez
  (el botón queda armado como «¿Seguro? Se borra todo»), cerrar el panel y volver a abrirlo
  dejaba el borrado **a un solo clic de distancia**. Ahora `reiniciarPanel()` desarma todas las
  confirmaciones —y descarta la vista previa de importación— al abrir y al cerrar.
- Se extrajeron `copiarTexto()` y `descargarTexto()`, que estaban duplicados a mano entre el plan
  y el panel.

### Verificación

- **354 aserciones**, 0 fallos. Bloque 36 (30): apertura y cierre con `Escape`, descarga
  simulada, vista previa que no modifica nada, fusión que no pierde lo que había, reemplazo en
  dos pasos, borrados que respetan el perfil, mensaje honesto sin repositorio, y el caso del
  botón armado que se reabre desarmado.

### Archivos

- `calculadora_CBD_v261203-0031.html`
- `BackUps/calculadora_CBD_v261203-0030_pre-ajustes.html`

---

## v261203-0030 — El mostrador es un perfil más

Cuatro correcciones pedidas tras usar la versión anterior.

### Cambiado

- **El modo mostrador deja de ser un botón.** Ahora es **una opción más del selector**
  («🏪 Mostrador (no se guarda)»), en el mismo sitio y con el mismo gesto que los demás
  perfiles. Se entra y se sale eligiendo, sin controles paralelos. El nombre del perfil
  personal ya no queda a la vista mientras hay un mostrador activo.
- **El aviso del mostrador se puede descartar** con una `✕`, y el descarte es permanente
  (`cbd:mostrador-aviso`). Desaparece el botón «Salir del modo mostrador»: para salir se elige
  otro perfil, y el aviso lo dice.
- **Separación visual**: la barra de perfiles se cierra con una línea horizontal y deja aire
  antes del formulario. Es una decisión previa (quién eres), no un campo más.
- **El perfil por defecto pasa a llamarse «Usuario 01»**. Va con **esquema 2**: una migración
  renombra el «Yo» que ponía la app, sin tocar nombres que haya puesto el usuario.

### Detalles

- Los botones de perfil ya no se bloquean en mostrador: al pulsarlos se sale del modo, que es
  lo que se espera. Antes quedaban deshabilitados sin explicación.
- El aviso vive dentro de la barra, para que la línea separadora quede debajo de los dos.

### Verificación

- **324 aserciones**, 0 fallos. El bloque 34 cubre el selector unificado (entrar, salir,
  volver), el descarte del aviso y que su recuerdo sobreviva al ir y venir. El 35 comprueba en
  una carga nueva que el «Yo» antiguo se migró a «Usuario 01» y que el documento quedó en el
  esquema 2.

### Archivos

- `calculadora_CBD_v261203-0030.html`
- `BackUps/calculadora_CBD_v261203-0029_pre-mostrador.html`

---

## v261203-0029 — Perfiles y modo mostrador

La calculadora era de una sola persona. Ahora hay perfiles —cada uno con su historial— y un
**modo mostrador** para quien atiende una tienda: consultas de clientes que no deben quedar
guardadas en ninguna parte.

### Añadido

- **Barra de perfil** bajo el aviso legal: selector, `＋ Nuevo`, `✎ Editar` y `🏪 Mostrador`.
  El editor sirve para crear, renombrar y eliminar (con confirmación en dos pasos). Nunca se
  puede borrar el último perfil.
- **Modo mostrador**: franja de aviso permanente, selector bloqueado, **cero escrituras**. El
  historial de la sesión vive en memoria (`historialEfimero`) para poder repasar las consultas,
  y desaparece al salir o al cerrar. Tampoco hay exportación: ni bloque de acciones ni hoja de
  impresión.
- **Cambiar de perfil limpia el resultado**: un plan pertenece a una persona, no puede
  sobrevivir al cambio ni exportarse con otro nombre encima.
- Los textos del historial cambian según el modo: en mostrador dicen que no se guarda nada, en
  lugar de prometer «se conservan los últimos 50».

### Corregido — grave

- **`is-hidden` no existía como regla CSS.** Solo estaba definida `.legal-banner.is-hidden`.
  Consecuencia: el bloque de historial se mostraba **desde el primer arranque, vacío**, y los
  tests no lo detectaban porque comprobaban la clase, no el estilo. Ahora es una utilidad con
  `display: none !important` y se verifica con `getComputedStyle`, que en jsdom sí resuelve las
  reglas de clase.
- Con datos de un esquema más nuevo, la barra de perfiles avisa y bloquea en lugar de ofrecer
  botones que no guardan nada.

### Verificación

- **319 aserciones**, 0 fallos. Bloques 34 y 35 nuevos: crear, cambiar, renombrar con
  normalización de espacios, nombre vacío rechazado con aviso, borrado en dos pasos que se
  lleva el historial del perfil, imposibilidad de quedarse sin ninguno, y modo mostrador —aviso,
  selector bloqueado, historial en memoria, **documento byte a byte idéntico**, exportación
  oculta— incluido arrancar con `cbd:modo` ya guardado.

### Archivos

- `calculadora_CBD_v261203-0029.html`
- `BackUps/calculadora_CBD_v261203-0028_pre-perfiles.html`

---

## v261203-0028 — F06: exportar el plan

El cálculo deja de morir en la pantalla. Ahora se puede sacar como texto (copiar o `.txt`) o
como PDF, y lo que se imprime es un documento pensado para el papel, no una captura de la app.

### Añadido

- **Bloque «📄 Exportar el plan»** dentro de la tarjeta de resultados: vista previa en texto y
  tres acciones — copiar, descargar `.txt`, imprimir/PDF.
- **`textoPlan(res)`**, función pura: mismo `res`, mismo texto. El plan incluye datos de
  partida, pauta, horario con su nota, cómo medirlo en gotas o porciones, referencias (base
  aplicada, ADI y umbral con su explicación), avisos y una pauta de inicio.
- **Hoja de impresión propia**: con `body.con-plan`, imprimir oculta cabecera, formulario y
  resultados, y saca solo el plan, en negro sobre blanco aunque el tema sea oscuro.

### Decisiones

- **Texto, no HTML.** Se copia a un mensaje, se pega en un correo y se imprime igual. Además
  no hay ninguna vía de inyección: todo va por `textContent`.
- **Una sola fuente para la nota del horario** (`notaHorario`), compartida por la tarjeta y el
  plan. Escrita dos veces, habrían acabado diciendo cosas distintas.
- **La copia imprimible es literalmente la misma cadena** que la vista previa: un test lo
  comprueba. Lo que lees es lo que se imprime.
- **`APP_VERSION` en el código**, comprobada contra el nombre del fichero en los tests. Es lo
  que permitirá comparar versiones cuando exista el botón de actualizaciones.

### Corregido durante la revisión

- **`Ctrl+P` antes de calcular habría sacado una hoja en blanco**: todo oculto y el plan vacío.
  Ahora la regla de impresión depende de `body.con-plan`, que solo se pone al calcular.
- `\s` en el envoltorio de líneas incluye el espacio duro, así que «(50 mg/día)» se partía por
  la mitad justo donde el espacio duro pretendía evitarlo. Se corta solo por espacio normal.
- La condición salía en minúscula (el mapa de nombres está pensado para media frase) y el
  ancho de columna se quedaba corto con «Umbral de interacciones», rompiendo la alineación.
  Ahora el ancho se calcula de la etiqueta más larga.

### Verificación

- **277 aserciones**, 0 fallos. Bloque 33 (21): contenido del plan, avisos de menor de edad,
  umbral y epilepsia, copia idéntica para imprimir, portapapeles simulado, impresión simulada y
  coincidencia entre la versión del código y el nombre del fichero.

### Archivos

- `calculadora_CBD_v261203-0028.html`
- `BackUps/calculadora_CBD_v261203-0027_pre-F06.html`

---

## v261203-0027 — F04: el historial, a la vista

El almacén llevaba desde `v261203-0026` registrando cada cálculo sin que nadie pudiera verlo.
Ahora hay un bloque plegable bajo los resultados, con una línea por cálculo y borrado
individual.

### Añadido

- **Bloque «🕘 Historial de cálculos»**, plegado y oculto cuando no hay nada. Contador visible
  en la cabecera (`3 cálculos`), con `aria-live` para que se anuncie al cambiar.
- Cada línea: **dosis por toma**, reparto diario, y contexto legible (`70 kg · Sublingual ·
  Ansiedad`), más fecha y hora.
- **Borrado en dos pasos**: el `✕` no borra, pide confirmación en la propia fila (`Borrar` /
  `Cancelar`). `Escape` cancela. Un solo clic no puede eliminar un dato de salud.
- El bloque **sobrevive a recargar**: se dibuja al arrancar desde el almacén.

### Decisiones

- **Fuera de `#results`**, no dentro: así se puede consultar el historial sin un cálculo
  válido en pantalla, y sigue oculto al imprimir (comparte la clase `.util`).
- **Las etiquetas se leen de los propios `<select>`**, no de un mapa duplicado. Si mañana se
  renombra una opción, el historial la sigue solo.
- **Los identificadores se sanean** antes de meterlos en un atributo: un `.json` importado no
  es de fiar.
- **Reutiliza el lenguaje visual** de los otros desplegables (mismo borde, mismo `summary`,
  mismo `box-count`), en claro y en oscuro.

### Corregido durante la revisión

- Al borrar una fila, el foco caía al `<body>` y el teclado volvía a empezar desde arriba.
  Ahora pasa a la fila siguiente; si ya no queda ninguna, a la cabecera del bloque.

### Verificación

- **256 aserciones**, 0 fallos. Bloque 32 (21): contador, contenido de la fila, etiqueta
  accesible del botón, confirmación en dos pasos, cancelación, foco tras borrar, orden
  (lo último arriba) y aislamiento por perfil. El bloque 27 comprueba además que el historial
  se recupera al recargar con su hora original.

### Archivos

- `calculadora_CBD_v261203-0027.html`
- `BackUps/calculadora_CBD_v261203-0026_pre-F04.html`

---

## v261203-0026 — Capa de almacén: un documento versionado

Antes de escribir el historial (F04) se cierra la base sobre la que se va a apoyar todo lo
demás: historial, exportación (F06), perfiles y diario (F16). Construir F04 sobre
`localStorage` suelto habría obligado a reescribirlo entero al llegar los perfiles.

Especificación completa en `docs/DISENO-datos.md`.

### Añadido

- **CAPA 1.5 · ALMACÉN**, entre DATOS y CÁLCULO. Sin DOM, sin interfaz: solo lectura,
  escritura y migración del documento.
- **Un único documento en `cbd:d`** con `app`, `schema`, `perfiles`, `perfilActivo`,
  `historial` y `diario`. Una escritura atómica y una exportación trivial.
- **Cadena de migraciones** `MIGRACIONES[n]` (puras, de n-1 a n). Un documento sin `schema`
  es un esquema 0 legítimo y se migra; lo que no parece un documento se aparta.
- **Historial que se materializa al pulsar «Calcular»**, no con un botón aparte: deduplicado
  por firma (repetir el mismo cálculo actualiza la hora, no crea otra línea) y con tope de
  50 entradas por perfil.
- **Cada entrada guarda `entrada` y `salida`**, más `motor` (versión del cálculo) y
  `offsetMin` (desfase local). Guardar solo la entrada habría permitido que un cambio futuro
  de los factores por vía reescribiera el pasado; el desfase es lo que hará posible agrupar
  por día en el calendario sin romperse con la zona horaria.
- **`exportar()` / `importar()`**: JSON con envoltorio y esquema; fusión por `id` con gana el
  `t` más reciente, o reemplazo explícito. Rechaza copias de un esquema más nuevo.
- **Modo mostrador** en la capa: con `cbd:modo = 'mostrador'` no se escribe nada. La
  preferencia vive en su propia clave para que recargar no devuelva al perfil personal.

### Protecciones

- **`schema` mayor que el actual ⇒ se lee y no se escribe.** Abrir una copia antigua desde
  `BackUps/` no puede degradar los datos buenos.
- **Documento corrupto**: no se tira. El texto original se conserva en `cbd:d.rescate` y la
  app arranca con un documento vacío en lugar de romperse.
- **Cuota llena**: se recorta el historial a la mitad y se reintenta una vez.
- Las claves que el código no entiende **se conservan** al reescribir.

### Corregido durante la verificación

- La primera validación daba por corrupto un documento sin `schema`, que es justo el caso que
  debía migrar. Ahora se distingue «documento antiguo» de «cosa que no es un documento».
- `era < SCHEMA_ACTUAL` comparaba `undefined` con un número y el estado salía `ok` en vez de
  `migrado`.

### Verificación

- **232 aserciones**, 0 fallos. Bloque 31 nuevo: registro al calcular, deduplicación, borrado
  por entrada, tope de 50, exportar/importar sin duplicar, archivo ajeno rechazado, documento
  corrupto con rescate, esquema futuro intacto, migración desde esquema 0 y modo mostrador sin
  una sola escritura.

### Archivos

- `calculadora_CBD_v261203-0026.html`
- `docs/DISENO-datos.md` (nuevo)
- `BackUps/calculadora_CBD_v261202-0025_pre-almacen.html`

---

## Documentación — `CONTEXTO.md` (sin cambio de código)

Se añade `CONTEXTO.md` como punto de entrada para retomar el proyecto sin historial de
conversación: estado, arquitectura por capas, convenciones, decisiones ya tomadas, pendiente
inmediato y trampas conocidas. `PLAN.md` y `tests/README.md` apuntan a él.

No se toca la aplicación. La versión sigue siendo `v261202-0025`.

---

## v261202-0025 — Hueco vacío bajo el pie de la tarjeta

Fallo estético reportado por el usuario: al ocultarse el aviso superior, el pie no se recortaba
y quedaba un espacio vacío entre la línea de descargo y el borde inferior del marco.

### Causa

`body` es un contenedor `display: flex` con `min-height: 100vh` y **sin `align-items`**, así que
se aplicaba el valor por defecto, `stretch`. La tarjeta crecía hasta la altura de la ventana en
lugar de ajustarse a su contenido, y el sobrante aparecía dentro, al final. Ocultar el aviso
acortaba el contenido y hacía visible el hueco.

No era un problema del aviso, sino de la maquetación: el hueco existía siempre que el contenido
no llenase la pantalla.

### Corregido

- `align-items: flex-start` en `body`. La tarjeta mide lo que mide su contenido y el fondo de la
  página cubre el resto, como corresponde.

### Verificación

- **207 aserciones**, 0 fallos. Bloque 30: el `body` alinea arriba, sigue centrando en
  horizontal, y el descargo es el último elemento de la tarjeta sin relleno extra detrás.

### Archivos

- `calculadora_CBD_v261202-0025.html`
- `BackUps/calculadora_CBD_v261202-0024_pre-pie.html`

---

## v261202-0024 — Desmarcar retira el consentimiento

Fallo detectado por el usuario en el flujo de aceptación: se podía **retirar la aceptación sin
consecuencia**. Marcar, aceptar, reabrir la ayuda, desmarcar la casilla y cerrar con `✕` dejaba
el aviso oculto y la aceptación guardada. El sistema creía tener un consentimiento que el
usuario acababa de quitar.

### Corregido

- **Desmarcar la casilla revoca la aceptación**: se borra `cbd-aviso` y el aviso vuelve a
  aparecer, con el estado que corresponda (incluido el rojo de «menor de 18» si procede).
- Volver a marcarla **no acepta por sí sola**: solo habilita el botón. La aceptación sigue
  siendo un acto explícito, igual que la retirada.

### Reestructurado

- El estado de aceptación pasa a una única función (`avisoAceptado()`), en lugar de repartir
  la comparación por tres sitios.
- `actualizarAvisoEdad()` ahora vuelve a mostrar el banner cuando no hay aceptación vigente.
  Antes solo lo ocultaba, así que no había forma de resucitarlo tras retirarla.
- Nuevo `safeRemove()`, tolerante a que `localStorage` no esté disponible.

### Verificación

- **203 aserciones**, 0 fallos. Bloque 29 nuevo: partiendo de una aceptación vigente,
  desmarcar la borra y devuelve el aviso al flujo, remarcar no acepta, pulsar el botón sí, y
  con edad menor el aviso reaparece en estado de peligro con su texto específico.

### Archivos

- `calculadora_CBD_v261202-0024.html`
- `BackUps/calculadora_CBD_v261202-0023_pre-revocar.html`

---

## v261202-0023 — La casilla no aparece hasta llegar al final de la guía

Segundo paso del consentimiento: no basta con querer aceptar, hay que haber llegado al final
del texto.

### Añadido

- Mientras no se llega al final del modal, la casilla **no se muestra**: en su lugar aparece
  «Desplázate hasta el final de la guía para poder aceptar», con `aria-live` para que se anuncie.
- Al alcanzar el final (margen de 8 px), la indicación desaparece y aparece la casilla. El
  botón sigue bloqueado hasta marcarla: son dos puertas, no una.
- Si el texto **cabe sin desplazarse**, la casilla aparece al abrir. La puerta solo existe
  cuando hay algo que leer.
- Si ya se aceptó antes, no se vuelve a pedir la lectura.
- Al abrir el modal, el contenido vuelve arriba (`scrollTop = 0`), para que la puerta tenga
  sentido en cada apertura.

### Accesibilidad

- La zona desplazable lleva `tabindex="0"`: sin eso, quien navega con teclado o lector de
  pantalla no puede desplazarla y quedaría encerrado sin poder aceptar. Ahora puede enfocarla
  y bajar con `Fin` o `Av Pág`.
- Se reevalúa al redimensionar la ventana, por si al girar el móvil deja de haber scroll.

### Verificación

- **192 aserciones**, 0 fallos. Bloque 28 nuevo, con métricas de scroll simuladas: oculta al
  abrir, oculta a mitad del texto, visible al llegar al final, botón aún bloqueado, habilitado
  al marcar, y la zona enfocable. Bloque 27 comprueba que la segunda visita no repite la
  puerta.

### Archivos

- `calculadora_CBD_v261202-0023.html`
- `BackUps/calculadora_CBD_v261202-0022_pre-lectura.html`

---

## v261202-0022 — Aceptación explícita con casilla

El botón «Entendido, cerrar» ya no se puede pulsar hasta marcar una casilla: el cierre deja
de ser un clic de trámite y pasa a ser una aceptación.

### Añadido

- **Casilla «He leído esta guía y entiendo que la calculadora no sustituye el consejo
  médico»** en el pie del modal, junto al botón.
- El botón **arranca desactivado** y solo se habilita al marcarla. Desmarcarla lo vuelve a
  desactivar.
- Si ya se aceptó en una visita anterior, la casilla aparece marcada y el botón habilitado:
  no se obliga a aceptar dos veces lo mismo.

### Detalles

- `disabled` impide el clic de un usuario, pero un evento sintético sí llegaría al manejador.
  Se añade una guarda propia (`if (aceptar.disabled) return`), de modo que la regla se cumple
  aunque el evento se fabrique.
- En móvil el pie se apila: la casilla ocupa el ancho y el botón se alinea a la derecha.

### Verificación

- **181 aserciones**, 0 fallos. Bloque 26 reescrito: botón desactivado de inicio, clic nulo
  con `disabled` y con evento sintético, `✕` y `Escape` sin efecto, habilitación y
  deshabilitación al marcar y desmarcar, aceptación final. Bloque 27 comprueba que en la
  segunda visita la casilla ya viene marcada.

### Archivos

- `calculadora_CBD_v261202-0022.html`
- `BackUps/calculadora_CBD_v261202-0021_pre-consentimiento.html`

---

## v261202-0021 — El aviso legal pasa a consentimiento de primera vez

El banner superior repetía lo que ya dice el pie. Ahora es un consentimiento, no un adorno
permanente.

### Cambiado

- El aviso **solo aparece hasta que se acepta**. Se acepta con el botón «Entendido, cerrar»
  del modal de ayuda, y no con cualquier cierre.
- **Cerrar con ✕, con `Escape` o tocando fuera no cuenta**: son gestos de salida, no de
  lectura. El aviso sigue visible y no se guarda nada.
- La aceptación se guarda en `localStorage` (`cbd-aviso`). En visitas posteriores el bloque no
  se muestra y **deja de ocupar espacio** (no queda un hueco vacío).
- Una vez aceptado, indicar una edad menor de 18 **no resucita el aviso**: el resultado ya
  muestra su propia alerta de menor de edad.
- `AVISO_VERSION` permite volver a pedir la aceptación si algún día cambia el texto.

### Sin cambios

- El aviso del pie se mantiene: es la advertencia permanente para quien vuelve.
- Sin JavaScript, el banner sigue visible siempre: es HTML estático, no depende del script.

### Verificación

- **171 aserciones**, 0 fallos. Bloques 26 y 27: ✕ y `Escape` no aceptan, el botón del pie sí,
  el bloque desaparece del flujo, la edad menor no lo resucita, y una segunda visita con el
  valor ya guardado arranca sin aviso y con el resto de la aplicación operativa.

### Archivos

- `calculadora_CBD_v261202-0021.html`
- `BackUps/calculadora_CBD_v261202-0020_pre-aviso.html`

---

## v261202-0020 — Fase 1 · F05 (conversor de unidades)

Herramienta independiente para traducir entre gotas, mililitros y miligramos, que era la
propuesta 14 de la lista original.

### Añadido

- **Bloque plegable «Conversor de unidades»** bajo el resultado, con cinco campos:
  gotas, mililitros, miligramos, concentración y tamaño de gota (gotas por ml).
- Se edita **cualquiera** de los tres primeros y los otros dos se recalculan a partir de él.
  Cambiar la concentración o las gotas por ml recalcula desde el último campo editado.
- **Resumen en vivo** con el dato que de verdad se busca: «1 gota ≈ 5,00 mg · 1 ml = 100 mg ·
  20 gotas/ml», anunciado por `aria-live`.
- **Al abrirlo hereda la concentración** que ya esté puesta en el formulario principal.
- El campo de gotas por ml existe porque **los cuentagotas no son iguales**: con 25 gotas/ml,
  un mililitro son 25 gotas y cada gota pasa de 5,00 a 4,00 mg.

### Decisiones

- **No toca el cálculo.** La dosis se sigue calculando con 20 gotas/ml, y el bloque lo dice
  expresamente: quien tenga un cuentagotas distinto lo usa para traducir los miligramos, no
  para alterar la pauta. Unificar ese valor con la tarjeta de dosis es candidato a F12.
- **Gotas y mililitros se convierten entre sí aunque falte la concentración**; solo la
  conversión a miligramos la necesita, y el bloque lo explica en lugar de quedarse en blanco.
- Sin unidad inventada: si no hay concentración, el campo de mg se vacía.

### Corregido en la revisión

1. Los mililitros se mostraban siempre con dos decimales, así que una gota suelta aparecía
   como «0,00 ml» y 50 mg como «0,500 ml». Ahora los decimales se adaptan al tamaño.
2. El contador del bloque reutilizaba la clase del verificador de interacciones (`.ia-count`),
   que no describía nada. Pasó a una clase neutra compartida (`.box-count`).
3. El conversor se imprimía con el plan. Excluido en `@media print`.

### Verificación

- **161 aserciones**, 0 fallos. Bloques 23 a 25: conversiones cruzadas en las tres direcciones,
  cuentagotas no estándar, ausencia de concentración, valores negativos, independencia del
  cálculo y herencia de la concentración.

### Archivos

- `calculadora_CBD_v261202-0020.html`
- `BackUps/calculadora_CBD_v261202-0019_pre-F05.html`

---

## v261202-0019 — Fase 1 · F03 (glosario en línea)

Los términos técnicos del resultado dejaban de ser opacos: se pueden desplegar sobre la
marcha, sin salir de la pantalla ni abrir el modal.

### Añadido

- **Cinco términos desplegables** en el resultado: *Referencia FSA* (ADI), *Base aplicada*
  (mg/kg/día), *Aprovechamiento* (biodisponibilidad), *umbral de referencia* y *efecto de
  primer paso* —este último solo aparece en la vía oral, que es donde se menciona.
- **Divulgación en línea**: al pulsar el término se abre su definición al final del párrafo;
  al volver a pulsar se cierra. `aria-expanded` refleja el estado y la caja lleva `role="note"`.
- **Sección 8 del modal: «Glosario de términos»**, generada desde la misma tabla que los
  términos en línea, así que no hay dos versiones de la misma definición. El aviso final pasa
  a ser la sección 9.

### Decisiones de diseño

- Se implementa con `<button>` y no con `title` ni una ventana flotante: el atributo `title`
  no funciona en táctil, no es accesible y no se puede leer con comodidad; y un tooltip
  posicionado por JavaScript no se puede verificar sin navegador real en este entorno.
- La definición se inserta **al final del párrafo**, no detrás de la palabra: abrirla a mitad
  de frase rompe la lectura.
- Los botones están fuera del `<form>` y llevan `type="button"`, así que no pueden enviar nada.

### Corregido en la revisión

- La primera versión insertaba la definición justo tras el término, partiendo la frase por la
  mitad («Aprovechamiento: *[definición]* intermedio, pero poco caracterizado…»). Movida al
  final del párrafo.

### Verificación

- **141 aserciones**, 0 fallos. Bloque 22: términos como botones, `aria-expanded`, apertura y
  cierre, aparición condicionada del término de primer paso, glosario del modal y numeración
  de secciones.

### Archivos

- `calculadora_CBD_v261202-0019.html`
- `BackUps/calculadora_CBD_v261202-0018_pre-F03.html`

---

## v261202-0018 — S3 (comunicación de la ADI) y limpieza de versiones

### Corregido — S3, el último hallazgo de la revisión general

La app avisaba de lo que ella misma recomendaba. Reparto medido sobre 648 combinaciones:
**54 % aviso ámbar, 37 % aviso de ADI, 9 % mensaje tranquilizador.** El ámbar había perdido
significado porque aparecía en más de la mitad de los casos.

El problema era conceptual: se trataban como equivalentes dos cosas distintas.

- La **ADI de la FSA** (0,15 mg/kg/día) es un límite de *consumo alimentario continuado en
  adultos sanos*. **Toda pauta terapéutica lo supera por definición**, así que como alerta solo
  podía ser ruido permanente.
- El **umbral de 70 mg** (1 mg/kg/día) sí es un aviso: es la dosis más baja en la que se
  observaron interacciones medicamentosas en humanos.

**Cambios:**

1. La ADI sale de las alertas y pasa a ser una **línea de referencia permanente** bajo la cifra:
   «Referencia FSA para consumo continuado en adultos: 10,5 mg/día. No es un techo terapéutico».
   Siempre visible, en tono neutro, recalculada con el peso.
2. El aviso de umbral se **contextualiza según la indicación**. En epilepsia, dolor crónico y
   náuseas —donde las dosis altas son la norma publicada— dice que es lo esperable y que por eso
   la supervisión médica deja de ser opcional. En el resto avisa de que es una dosis alta y
   sugiere revisarla antes de subir.
3. El mensaje verde deja de compararse con la ADI y se refiere al umbral real.

**Reparto resultante:** 54 % aviso de umbral · 46 % mensaje verde · 0 % avisos de ADI.
El ámbar vuelve a ser informativo.

### Limpieza

- Las **seis versiones antiguas** se han movido a `BackUps/`, con verificación previa de que el
  contenido ya existía allí byte a byte. La raíz queda con un solo HTML, el actual.
- La convención de copias se simplifica: con git, el historial es el propio repositorio.

### Verificación

- **122 aserciones**, 0 fallos. Bloque 21 nuevo: referencia FSA siempre visible, ausencia de
  alerta de ADI, mensaje verde bajo el umbral y contextualización por indicación.

### Archivos

- `calculadora_CBD_v261202-0018.html` (único HTML en la raíz)
- `BackUps/calculadora_CBD_v261202-0017_pre-S3.html` y las seis versiones antiguas movidas

---

## v261202-0017 — Saneamiento tras la revisión general

Sin funcionalidades nuevas: corrige lo que la revisión `docs/REVISION-general-0016.md` encontró.

### Corregido

- **Resultados que mentían (S1).** Si la validación fallaba, la tarjeta seguía mostrando la
  dosis anterior; y cambiar un dato no invalidaba la cifra en pantalla. Ahora un error oculta
  el bloque, y cualquier cambio en el formulario lo marca como desactualizado con un aviso y
  lo atenúa hasta que se vuelve a calcular.
- **Campo «sexo» eliminado (S2).** Se recogía y no intervenía en ningún cálculo; no existe
  ajuste mg/kg por sexo en la literatura, así que mantenerlo era engañoso.
- **Borde de los controles (S4).** Pasa de 1,48:1 a **3,5:1** con un token propio
  (`--input-border`), sin oscurecer los bordes decorativos. Cumple WCAG 1.4.11.
- **Panel de diagnóstico fuera de la interfaz (S5).** Ya no ocupa el primer bloque con
  «Listo. Pulsa Calcular»: solo aparece ante un error, o siempre con `?debug` en la URL.

### Añadido

- `@media print`: oculta formulario, cabecera y banners y deja solo el resultado. Es la base
  que necesitará F06 (exportar el plan).
- `<meta name="description">` y versión en el `<title>`, para distinguir ficheros abiertos.
- La vía de consumo pasa a ancho completo: sus opciones son largas y quedaban apretadas.

### Infraestructura

- **Los tests entran en el proyecto** (`tests/`, 112 comprobaciones). Antes vivían en
  `~/.cache`, fuera del repositorio: en una sesión nueva no había red de seguridad. `run.js`
  detecta solo la versión más reciente, con `README` y `package.json` para `npm test`.
- **`git init` + primer commit.** Hasta ahora el historial eran ficheros sueltos.

### Pendiente y no tocado

- **S3 (comunicación de la ADI y del umbral de 70 mg).** Es una decisión de contenido: la app
  avisa de lo que ella misma recomienda en el 54 % de los casos y el mensaje tranquilizador
  solo aparece en el 9 %. Requiere reescribir textos, no código.
- **Limpieza de ficheros.** Siguen cinco versiones en la raíz y un backup duplicado
  (`BackUps/…0012.html` es idéntico a `…0012_pre-F00.html`). Borrarlos requiere permiso
  explícito; con git ya no son necesarios.

### Verificación

- **112 aserciones**, 0 fallos. Nuevos bloques 19 y 20: invalidez de resultados, ocultación
  tras error, desaparición del campo sexo, token de borde, hoja de impresión y versión en el
  título.
- `node --check` OK · balance HTML OK · sin ids duplicados.

### Archivos

- `calculadora_CBD_v261202-0017.html` (nuevo)
- `BackUps/calculadora_CBD_v261202-0016_pre-limpieza.html` (copia previa)
- `tests/` (nuevo), `.gitignore`, repositorio git inicializado

---

## v261202-0016 — Fase 2 · F10 (verificador de interacciones)

Añade el bloque de medicación al formulario y convierte el resultado en un aviso específico
cuando hay riesgo.

### Añadido

- **«¿Tomas algún medicamento?»** como `<details>` plegable dentro del formulario, con
  **18 grupos** y un contador en vivo («ninguno marcado», «2 marcados») anunciado por
  `aria-live`.
- **Tres niveles de riesgo**, asignados por nosotros a partir de la ficha técnica de Epidiolex
  y de la alerta de la ANSM (la ANSM publica la lista, no los niveles):
  - **Alto** — anticoagulantes, antiepilépticos, inmunosupresores, analgésicos. Cada uno con
    su consecuencia concreta, no una frase genérica.
  - **Precaución** — benzodiacepinas, antipsicóticos y litio, antidepresivos, estatinas,
    IBP, levotiroxina, digoxina, repaglinida, tizanidina, antifúngicos, metadona, propofol.
  - **Reduce el efecto del CBD** — rifampicina y rifabutina, hierba de San Juan. Se avisa de
    que la dosis calculada puede quedarse corta, que es lo contrario de lo que suele
    advertirse.
- Los avisos de interacción se colocan **antes** que los de dosis: es el riesgo que puede
  desaconsejar el producto por completo.
- La selección viaja en `window.cbdUltimo.entrada.interacciones`, lista para el historial (F04).
- **Modal §5 actualizado** con la lista completa por grupos, la fecha de la alerta, el sentido
  inverso de los inductores y una referencia al verificador del formulario.

### Corregido en la revisión (3 fallos)

1. **El diflunisal estaba mal clasificado**: la ANSM lo agrupa con los analgésicos, pero es un
   AINE, no un opioide. El aviso decía «depresión respiratoria», que no aplica. Ahora el grupo
   se llama «Analgésicos» y el riesgo distingue opioides de AINE.
2. **Dos afirmaciones imprecisas** en el primer borrador: «puede multiplicar el efecto»
   (demasiado categórico) y «rechazo del injerto» (con inmunosupresores el riesgo es
   toxicidad por niveles elevados, no rechazo). Sustituidas por el riesgo real de cada grupo.
3. **`Enter` sobre el `<summary>` rompía el desplegable.** El atajo de teclado del formulario
   capturaba `Enter` en cualquier elemento y llamaba a `calcular()`, impidiendo abrir o cerrar
   el bloque con el teclado. Ahora se excluyen `SUMMARY` y `BUTTON`.

### Verificación

- **96 aserciones** en 18 bloques: las 18 casillas, etiquetas asociadas, contador, los tres
  niveles, el orden de los avisos, la deselección, el snapshot y el comportamiento del teclado.
- `node --check` OK · balance HTML OK · sin ids duplicados.
- 3 pasadas; la primera encontró los 3 fallos, las dos siguientes limpias.

### Archivos

- `calculadora_CBD_v261202-0016.html` (nuevo)
- `BackUps/calculadora_CBD_v261202-0015_pre-F10.html` (copia previa)

---

## v261202-0015 — Fase 2 · F08 (objetivo, reparto y factores)

Implementa las dos deudas que la investigación de `docs/INVESTIGACION-pauta-y-vias.md` dejó
sobre la mesa, en una sola versión para no cambiar las cifras dos veces.

### Añadido

- **Selector «Objetivo del día»** con tres opciones y su reparto:
  - *Mantenimiento diario* → 2 tomas (mañana y noche).
  - *Descanso nocturno* → 1 toma, 60–90 min antes de acostarse.
  - *Enfoque diurno* → 2 tomas (mañana y mediodía).
- **Tercera toma automática** cuando la vía dura ≤ 3 h y el objetivo lo permite, con
  explicación visible («se añade una tercera toma porque esta vía dura poco»).
- **La cifra principal pasa a ser la dosis por toma**, con el total diario debajo. El reparto
  deja de ser un divisor oculto.
- **Nota de reparto** que compara la separación real entre tomas con la duración del efecto:
  si no la cubre, lo dice («entre una y otra queda un hueco y la cobertura no es continua»).
- **Avisos de dosis no medible**: menos de media gota por toma, volumen de vapeo por debajo de
  0,02 ml, o una toma menor que una porción. Y sugerencia de producto más concentrado cuando
  harían falta más de 40 gotas o más de 6 porciones al día.
- **El vapeo deja de expresarse en gotas** (usaba «0,1 gotas»): ahora muestra ml de líquido,
  con `CBD por ml` en lugar de `CBD por gota`.
- **Hint del objetivo** que señala combinaciones incoherentes (insomnio con enfoque diurno,
  ansiedad con descanso nocturno, descanso nocturno con vapeo) sin bloquear al usuario.

### Cambiado — factores de vía (modelo A)

| Vía | Antes | Ahora |
|---|---|---|
| Sublingual | 1,0 | 1,0 |
| Comida / infusión | 2,0 | **1,3** |
| Vapeo | 0,5 | **0,25** |

Motivo: dos fuentes independientes dan una relación oral:inhalado de ≈5,2 (31 % / 6 %) y
≈5,71 (equivalencia de THC). Con 2,0 / 0,5 el cociente era 4:1 y, traducido a CBD absorbido,
**el vapeo recibía 2,6 veces más que el sublingual** mientras la interfaz lo presentaba como
«la mitad de dosis». Ver §2 del informe.

### Impacto sobre las cifras (ansiedad, 70 kg, moderada)

| Vía | v0014 | v0015 |
|---|---|---|
| Sublingual, mantenimiento | 11,7 mg × 3 tomas (35 mg/día) | **17,5 mg × 2 tomas (35 mg/día)** |
| Comida, mantenimiento | 23,3 mg × 3 (70 mg/día) | **22,8 mg × 2 (45,6 mg/día)** |
| Vapeo, mantenimiento | 5,8 mg × 3 (17,5 mg/día) | **2,9 mg × 3 (8,7 mg/día)** |

El total diario sublingual no cambia: solo su reparto. Las otras dos vías bajan, que es la
dirección segura.

### No incluido a propósito

- **«Alivio puntual»** no se implementó como objetivo. Una dosis de rescate solo tiene sentido
  dentro de un episodio registrado (F16); inventar una dosis única sin ese contexto sería
  fabricar una cifra. Anotado en `PLAN.md`.

### Corregido durante la revisión (5 fallos reales)

1. La nota decía «cada 2–6 h» mientras las tarjetas mostraban mañana y noche (12 h de
   separación). Contradecía lo que la propia interfaz enseñaba.
2. «Mantenimiento» se describía como «nivel continuo», que es falso con un hueco de 6 h.
3. El vapeo mostraba «0,1 gotas por toma», una unidad sin sentido para esa vía.
4. Con una sola toma, la rejilla de tres columnas dejaba una tarjeta estrecha a la izquierda.
5. Faltaba la cautela de somnolencia matinal al concentrar toda la dosis por la noche.

### Verificación

- `node --check` OK · balance HTML OK · sin ids duplicados.
- **73 aserciones** en 15 bloques, incluida una **matriz de 972 combinaciones**
  (peso × condición × gravedad × vía × objetivo) contrastada contra la fórmula recalculada de
  forma independiente, más la coherencia «dosis × tomas = total» y el número de tarjetas.
- 3 pasadas; la primera encontró los 5 fallos de arriba, las dos siguientes limpias.

### Archivos

- `calculadora_CBD_v261202-0015.html` (nuevo)
- `BackUps/calculadora_CBD_v261202-0014_pre-F08.html` (copia previa)

---

## v261202-0014 — Fase 1 · F02 (guía de biodisponibilidad y tiempos)

Añade, dentro de la tarjeta de resultados, una **ficha de la vía** que explica qué esperar y
por qué la dosis cambia tanto entre vías de administración.

### Añadido

- **`#viaGuide`**, situado entre el desglose de gotas y los avisos. Estructura: tres celdas
  (inicio / máximo / duración) y dos párrafos (aprovechamiento + matiz). Se regenera en cada
  cálculo según la vía seleccionada.
- Contenido por vía, con rangos citados:
  - **Sublingual**: 15–30 min · 30–90 min · 2–6 h.
  - **Vapeo**: 3–10 min · 10–30 min · 1–3 h · ≈31 % de biodisponibilidad.
  - **Comida**: 30–120 min · 1–4 h · 4–8 h · ≈6 % en ayunas.
  - **Infusión**: mismos tiempos que oral, con aviso de solubilidad.
- Estilos nuevos: `.via-guide`, `.vg-*`. Sin estilos inline.

### Corregido

- El modal (§6) afirmaba que el sublingual tiene «buena biodisponibilidad» sin matices. Ahora
  cita los rangos y añade el hallazgo de que, con aceites comerciales, gotas y cápsulas dan
  perfiles plasmáticos equivalentes: la ventaja depende de la técnica, no del formato.

### Pendiente de decisión (no tocado)

- **`FACTOR_VIA` sigue en sublingual 1,0 / oral 2,0.** Si el ensayo de 2024 se confirma, esa
  relación de 2× es más de lo que sostiene la evidencia para aceites comerciales. Cambiarla
  altera todas las cifras de la vía oral, así que se deja para una decisión explícita en la
  Fase 2 (candidata a revisión junto con F11).

### Fuentes

- **Millar et al. 2018**, *A Systematic Review on the Pharmacokinetics of Cannabidiol in
  Humans*, Front Pharmacol (PMC6275223): Tmax 0–4 h; biodisponibilidad inhalada ≈31 %.
- **Perucca & Bialer 2020**, CNS Drugs (DOI 10.1007/s40263-020-00741-5): biodisponibilidad
  oral absoluta ≈6 % en ayunas, hasta 4× con comida rica en grasa; 70–75 % eliminado en el
  primer paso hepático.
- **Johnson et al. 2024**, Cannabis and Cannabinoid Research (DOI 10.1089/can.2023.0117):
  gotas sublinguales vs cápsulas, sin diferencias significativas (Tmax 4 h en ambos).

### Corregido en la revisión posterior (4 fallos reales)

La primera entrega de F02 no se dio por buena. La revisión del diff encontró:

1. **Valor silenciosamente mal interpretado al cambiar de vía.** El campo conservaba su
   contenido, pero el número significa otra cosa: el valor por defecto `10%` pasado a
   «comida» se leía como **10 mg por porción** (7 porciones/día), y un `20` de porciones
   devuelto a sublingual se leía como **20 % = 200 mg/ml**. Un factor 10 de error, sin aviso.
   Ahora el campo se vacía cuando el formato no encaja con la vía de destino, y la barra de
   estado lo explica.
2. **Contradicción interna en la ficha sublingual.** El indicador decía «máximo 30–90 min»
   mientras el matiz decía que no hay diferencias con cápsulas (cuyo máximo es 1–4 h). El
   matiz ahora explica el caso: si el aceite se traga, los tiempos se alargan hasta los de
   la vía oral.
3. **Etiquetas de 10,9 px en mayúsculas.** `text-transform: uppercase` a .68rem es pequeño de
   más y algunos lectores de pantalla deletrean el texto en mayúsculas. Ahora van en caja
   normal a .72rem.
4. **Rejilla de 3 columnas sin defensa en móvil.** A 320–360 px las celdas quedaban por debajo
   de 50 px. Ahora `minmax(0, 1fr)` evita el desbordamiento y en ≤600 px las celdas pasan a
   filas etiqueta/valor.

### Verificación

- `node --check` en ambos bloques: OK · balance HTML: OK · sin ids duplicados.
- **73 aserciones** en 15 bloques: cálculo, ficha por vía, cambio de vía sin arrastre de
  valores, matriz de 324 combinaciones, entradas atípicas, modal, tema, textos clínicos,
  higiene de estilos: **73 OK, 0 fallos**.
- 5 pasadas. Las dos últimas, sin hallazgos.

### Archivos

- `calculadora_CBD_v261202-0014.html` (nuevo)
- `BackUps/calculadora_CBD_v261202-0013_pre-F02.html` (copia previa)

---

## v261202-0013 — Fase 0 (F00) + F01

**Nada cambia en el resultado numérico de la calculadora.** Cambia la estructura interna,
se corrigen afirmaciones clínicas y se añade el aviso legal persistente.

### Añadido

- **F01 · Aviso legal persistente** (`#legalBanner`) bajo la cabecera. No es descartable
  a propósito: es la única advertencia visible antes de introducir datos. Incluye un botón
  «Leer por qué» que abre el modal de ayuda.
- El banner **cambia a estado de peligro** cuando la edad declarada es menor de 18 años,
  con un texto específico sobre la ausencia de dosis de referencia pediátrica.
- `#results` pasa a tener `aria-live="polite"`: los resultados se anuncian a lectores de
  pantalla al calcular.
- Estilos nuevos acotados: `.legal-banner`, `.alert-inline`, `.alert-ok`, `.sr-only`,
  `:focus-visible`.
- Mensaje positivo (`alert-ok`) cuando el cálculo queda dentro de los rangos de
  referencia, en lugar de dejar el bloque de alertas vacío.

### Corregido (F00 · auditoría clínica)

- **El error de fondo del texto anterior**: la app decía «0,15 mg/kg/día … (por ejemplo,
  1 mg/kg/día en niños)». Ese `1 mg/kg/día` **no era una dosis pediátrica**: es el umbral
  de interacciones medicamentosas de la FSA (1 mg/kg/día ≈ 70 mg en un adulto de 70 kg).
  El texto lo había convertido en recomendación infantil. Eliminado.
- El modal ahora declara explícitamente que **la FSA no establece ADI para menores** y
  desaconseja su consumo salvo indicación médica (igual que en embarazo, lactancia,
  búsqueda de embarazo e inmunosupresión).
- Dosis de epilepsia alineadas con la ficha técnica de Epidiolex: inicio 5 mg/kg/día,
  mantenimiento 10 mg/kg/día, máximo 20 mg/kg/día. Antes se citaba un rango suelto.
- El aviso de la ADI **ya no usa 10 mg fijos**: se calcula con el peso real
  (`peso × 0,15`). Antes una persona de 50 kg recibía la misma advertencia que una de
  100 kg.
- El umbral de interacción se acota a `min(70 mg, peso × 1 mg/kg)` en lugar de 70 mg
  fijos, para no quedar por encima del umbral en personas de peso bajo.

### Refactorizado (sin cambio de comportamiento)

- El bloque 2 de JS se reorganiza en capas: **datos → cálculo → render → arranque**.
  `calcular()` ya no mezcla lectura del DOM, aritmética y escritura. `calcularDosis()` es
  una función pura (entrada → números) que podrán reutilizar el historial (F04), la
  exportación (F06) y el diario (F16).
- `CONDICIONES`, `FACTOR_VIA` y el nuevo `LIMITES` llevan comentario de fuente.
  `FACTOR_VIA` queda documentado explícitamente como *ajuste orientativo, no equivalencia
  farmacocinética*.
- Validación centralizada: edad 1–120, peso 1–400 kg, condición y vía conocidas. Antes
  solo se comprobaba `peso > 0` y la edad `NaN`.
- `innerHTML` con estilos inline eliminado (el aviso de vapeo usaba `style="margin-top:.8rem"`).
- El modal de ayuda pasa a un controlador con **gestión de foco**: al abrirse enfoca el
  botón de cerrar y al cerrarse devuelve el foco al elemento de origen.

### Fuentes

- **FSA / ACNFP-COT**, *Joint position paper on establishing a provisional ADI for pure
  form (≥98%) CBD in foods*, octubre 2023. ADI 0,15 mg/kg/día (10 mg/día en 70 kg);
  70 mg/día = 1 mg/kg/día como dosis más baja con interacciones observadas; exclusión de
  menores, embarazo, lactancia e inmunodeprimidos.
  <https://acnfp.food.gov.uk/JointpositionpaperfromACNFP&COTonestablishingprovisionalADIforpureformCBDinfoods>
- **FDA**, ficha técnica de Epidiolex (2018): 2,5 mg/kg cada 12 h de inicio (5 mg/kg/día),
  5 mg/kg cada 12 h de mantenimiento (10 mg/kg/día), máximo 10 mg/kg cada 12 h
  (20 mg/kg/día).
  <https://www.accessdata.fda.gov/drugsatfda_docs/label/2018/210365lbl.pdf>
- **FSA 2020 → 2023**: el límite anterior de 70 mg/día para adultos sanos se sustituye
  por la ADI de 10 mg/día al evaluar datos de uso crónico en alimentos (efectos hepáticos).

### Verificación

- `node --check` sobre los dos bloques `<script>`: OK.
- Balance de etiquetas HTML (`html.parser`): sin errores, sin etiquetas sin cerrar.
- 51 aserciones en jsdom (carga, estructura, cálculo, edad menor, umbral de interacción,
  vía oral, entradas inválidas, modal, tema, textos clínicos): 51 OK.
- 16 aserciones de segunda pasada, incluida una **matriz de 324 combinaciones**
  (peso × condición × gravedad × vía) contrastada contra la fórmula recalculada de forma
  independiente: 16 OK.
- 3 pasadas de revisión; la tercera sin hallazgos.

### Archivos

- `calculadora_CBD_v261202-0013.html` (nuevo)
- `BackUps/calculadora_CBD_v261202-0012_pre-F00.html` (copia previa)
- `calculadora_CBD_v261202-0012.html` (se conserva intacto)

---

## v261202-0012 — versión de partida

Estado recibido: calculadora funcional de un solo archivo, con tema claro/oscuro, modal
de ayuda y persistencia del tema.
