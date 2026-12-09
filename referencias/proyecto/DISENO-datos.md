# DISEÑO — Datos, almacén y perfiles

Especificación del almacenamiento del proyecto. Fija el esquema **antes** de que exista
interfaz, porque el historial (F04), la exportación (F06), los perfiles y el calendario (F16)
dependen de él.

**Estado:** esquema `3`. Capa `ALMACÉN` en `v261203-0026`; historial (F04) en `v261203-0027`;
plan (F06) en `v261203-0028`; perfiles y modo mostrador en `v261203-0029`/`v261203-0030`.
El panel de ajustes, en `v261203-0031`.

---

## 1. Principio

> Un solo archivo HTML, y **ningún dato dentro de él**.

Cualquier cosa que se escriba en el HTML se pierde al cambiarlo por la versión siguiente. Los
datos viven fuera: en el navegador mientras trabajas, y en un `.json` que tú controlas cuando
quieres sacarlos de ahí.

No hay red. Ni al arrancar, ni al calcular, ni al guardar. La única excepción posible es el
botón explícito de «Buscar actualizaciones» (§9).

## 2. Dónde viven

| Clave | Contenido | Ámbito |
|---|---|---|
| `cbd:d` | **El documento**: perfiles, historial, diario | Datos de salud |
| `cbd:d.rescate` | Copia literal del documento si no se pudo leer | Seguridad |
| `cbd:modo` | `'mostrador'` cuando el modo efímero está activo | Modo de sesión |
| `cbd:mostrador-aviso` | `'1'` si el usuario descartó el aviso del mostrador | Preferencia de interfaz |
| `cbd:conc-mostrador` | Lista de concentraciones del mostrador | Preferencia del modo |
| `cbd-theme` | `'auto' \| 'light' \| 'dark'` | Preferencia del dispositivo |
| `cbd-aviso` | Versión del aviso legal aceptada | Consentimiento |

`cbd-theme` y `cbd-aviso` **no** se migran al documento a propósito: son del dispositivo y de
la persona que lo usa, no del perfil. Si estuvieran dentro, borrar un perfil borraría el
consentimiento y la app volvería a pedirlo sin motivo (`CONTEXTO.md` §7).

`localStorage` no es un archivo: es una base de datos del navegador, por origen y perfil de
usuario. Para `file://` el origen es compartido, así que **una versión nueva del HTML ve los
datos de la anterior** en el mismo navegador. No los ve en otro navegador, ni en otro equipo,
ni en una ventana privada distinta.

## 3. Esquema v1

```js
{
  app:      'calculadora-cbd',
  schema:   3,
  escrito:  1764691200000,          // epoch ms del último guardado
  perfiles: [
    { id: 'p_local', nombre: 'Usuario 01', tipo: 'personal', creado: 1764691200000,
      concentraciones: ['10'] }
  ],
  perfilActivo: 'p_local',
  historial: [ /* entradas, orden cronológico ascendente */ ],
  diario:    [ /* reservado para F16 */ ]
}
```

Entrada de historial:

```js
{
  id:        'h_...',
  perfilId:  'p_local',
  t:         1764691200000,         // epoch ms
  offsetMin: 60,                    // desfase local al registrar (min al este de UTC)
  motor:     1,                     // versión del cálculo que produjo `salida`
  entrada:   { edad, peso, via, condicion, gravedad, objetivo, interacciones },
  salida:    { dosisPorToma, dosisDiaria, tomas, mgPorKg, adiMg,
               umbralInteraccionMg, gotas, porciones, conc }
}
```

Tres decisiones que no son obvias:

- **Se guarda la salida, no solo la entrada.** Si solo guardáramos los datos del formulario y
  recalculáramos al mostrar, un cambio futuro de los factores por vía **reescribiría el
  pasado**: el historial mostraría cifras que el usuario nunca vio. El historial es un
  registro, no una caché.
- **`motor`** es la versión del cálculo, independiente de `schema`. Sube cuando cambia una
  fórmula, no cuando cambia la forma del documento. Permite marcar «calculado con una versión
  anterior» sin migrar nada.
- **`offsetMin` y no una fecha formateada.** Con epoch + desfase se puede agrupar por día local
  en el calendario sin romperse al cambiar de zona horaria o con el horario de verano.

## 4. Cómo sobrevive a las versiones

Cuatro reglas, en orden de importancia:

1. **`schema` + cadena de migraciones.** `MIGRACIONES[n]` transforma el documento de `n-1` a
   `n`. Se aplican en orden al cargar. Cada paso es una función pura y se prueba con un
   fixture del esquema antiguo. Ya hay tres: `0 → 1` (normalizar), `1 → 2` (renombrar el
   perfil «Yo», que era el nombre por defecto que ponía la app) y `2 → 3` (añadir la lista de
   concentraciones, `['10']`).
2. **Solo campos aditivos.** Se añaden campos; no se renombran ni se reutilizan con otro
   significado. Si un renombrado es inevitable: migración + conservar el viejo como `legacy_*`
   durante una versión completa.
3. **Lectura defensiva.** Todo campo se lee con su valor por defecto
   (`e.entrada.via || 'sublingual'`). Un documento al que le falta algo no debe romper la app.
4. **Nunca degradar.** Si `schema` guardado > `SCHEMA_ACTUAL`, la app **lee y no escribe**.
   Abrir una copia antigua desde `BackUps/` no puede destruir los datos buenos.

Y una regla de higiene al reescribir: **conservar las claves que no se entienden**. Un
documento escrito por una versión futura que pase por una migración no debe perder lo que no
sabe interpretar.

## 5. Historial

- Se escribe **al pulsar «Calcular»**, solo si el resultado es válido. No hay botón aparte: el
  acto de calcular es el acto de registrar.
- **Deduplicación**: si la firma de la entrada coincide con la última del mismo perfil, no se
  crea otra; se actualiza su `t`. Pulsar «Calcular» dos veces seguidas no genera ruido.
- **Tope de 50 entradas por perfil**. Al superarlo se descartan las más antiguas.
- **Borrado por entrada**: cada línea tendrá su `[X]`, con confirmación. Borrar una entrada es
  borrar un dato de salud, así que no puede ser un clic accidental.
- La firma incluye: edad, peso, vía, condición, gravedad, objetivo, interacciones y dosis por
  toma. Cambiar cualquier cosa que altere el resultado crea una entrada nueva.

## 6. Perfiles

| Tipo | `tipo` | Se guarda | Uso |
|---|---|---|---|
| Personal | `personal` | Sí | Uso normal |
| Mostrador | `efimero` | **No** | Tienda: consultas de clientes, sin dejar rastro |

El perfil de mostrador **es una opción más del selector de perfiles**, no un botón aparte.
El identificador `p_mostrador` es virtual: no vive en `perfiles`, solo marca el modo.

El perfil de mostrador:

- La marca de modo vive en `cbd:modo` (clave aparte, sin datos) para que un recargado no
  devuelva al usuario al perfil personal con datos de un cliente cargados.
- **Nada se escribe**: el historial vive en memoria (`historialEfimero`), se puede repasar
  durante la sesión y desaparece al salir del modo o al cerrar.
- **Sin exportación**, salvo petición expresa: exportar «todo» desde el mostrador se llevaría
  datos de clientes a un archivo.
- Lleva una banda visible («Modo mostrador — no se guarda nada») que **se puede descartar**
  con su `✕`. El descarte es permanente (`cbd:mostrador-aviso`); el estado sigue a la vista en
  el selector, que es además la forma de salir eligiendo otro perfil.

Es la misma mecánica que una ventana privada, sin depender del navegador.

## 7. Exportar e importar

**Formato**: un `.json` con envoltorio y versión.

```js
{ app: 'calculadora-cbd', schema: 3, exportado: 1764691200000, datos: { … } }
```

- **Exportar todo** → ese archivo.
- **Exportar historial** → `.csv` de solo lectura, para hoja de cálculo.
- **Importar** admite el archivo con o sin envoltorio:
  - `fusionar` (por defecto): por `id`; gana el `t` más reciente. Perfiles e historial se
    unen; nunca se pierde lo que ya había.
  - `reemplazar` (explícito): el archivo sustituye el documento actual, previa confirmación.
- **Vista previa** antes de aplicar: «12 nuevas, 3 actualizadas».

**Limitación conocida de la v1**: sin *tombstones*, importar un backup anterior a un borrado
puede resucitar la entrada borrada. Se documenta; se arreglaría añadiendo un registro de bajas
con `id → t` en un esquema futuro (el actual es el 3).

## 8. Borrar

Tres niveles, cada uno con su confirmación:

1. Una entrada → `[X]` en su línea.
2. Un perfil completo → borra su historial y su diario.
3. Todo → el documento entero. Doble paso, y solo si el usuario escribe o confirma de forma
   explícita. Las preferencias del dispositivo (`cbd-theme`, `cbd-aviso`) se ofrecen aparte,
   porque no son datos de salud.

Antes de cualquier borrado masivo, la app ofrece exportar.

## 9. Actualizaciones

La app no hace ninguna petición de red al arrancar ni al calcular. El botón «Buscar
actualizaciones» es una petición **explícita del usuario** y por tanto legítima, pero con dos
condiciones:

- **Sin repositorio configurado, no intenta nada**: muestra la explicación honesta en lugar de
  fingir que comprueba. `REPO_ACTUALIZACIONES` es la única constante que hay que rellenar.
- **Fallar es normal**: sin conexión, el botón dice que no pudo comprobarlo y ofrece el enlace
  para hacerlo a mano. Nunca deja la sensación de que la app está «actualizada» cuando no lo
  sabe.

Cuando exista repositorio, la comprobación consulta la última release y compara con la versión
del HTML. No se descarga ni se instala nada sola.

## 10. Límites conocidos

| Límite | Consecuencia |
|---|---|
| `localStorage` ≈ 5 MB | Suficiente para 50 entradas + diario moderado; al llenarse se recorta y se avisa |
| Sin sincronización | Dos pestañas abiertas pueden pisarse; gana la última escritura |
| Datos en texto plano | Quien tenga acceso al equipo puede leerlos; se dice en la interfaz |
| `file://` comparte origen | Una copia del HTML en `BackUps/` lee los mismos datos: de ahí la regla de no degradar |
| Navegadores que limpian al cerrar | El historial desaparece; el `.json` es la única garantía |

## 11. Decisiones cerradas

| Tema | Decisión |
|---|---|
| Almacén | Una sola clave `cbd:d`, documento único |
| Escritura del historial | Al pulsar «Calcular», con deduplicación y tope de 50 |
| Contenido de la entrada | Entrada **y** salida, más `motor` |
| Migraciones | Cadena pura por esquema, probada con fixtures |
| Esquema futuro | Se lee, no se escribe |
| Perfil de mostrador | No escribe nada; sin exportación |
| Importación | Fusión por defecto, reemplazo explícito |
| Red | Ninguna, salvo el botón de actualizaciones |
