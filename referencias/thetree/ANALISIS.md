# Análisis de la calculadora de dosis de The Tree CBD

**Objeto:** <https://thetreecbd.com/es/calculadora-dosis-cbd>
**Fecha de captura:** 2026-12-03
**Método:** descarga del HTML y del JS del tema, ingeniería inversa del endpoint y
sondeo controlado de 160 combinaciones reales.
**Resultado:** la lógica es **server-side**; se reconstruyó por completo y se validó
contra el servidor con **141/141 coincidencias** (más pruebas adicionales de decimales y 0 kg).

---

## 1. Resumen ejecutivo

- La calculadora **no calcula en el navegador**. Es un formulario de Elementor Pro que
  hace `POST` a `admin-ajax.php`; el servidor devuelve el HTML con el resultado ya
  formateado (`data[1].resultat`).
- Solo se usan **tres variables reales**: peso, nivel de gravedad y «es para mi
  mascota». El género (hombre/mujer/nr) **no cambia el resultado**; el embarazo se
  bloquea **solo en el cliente** y el servidor lo ignora.
- La fórmula es una **pauta fija de 5 / 9 / 13 mg de CBD por cada bloque de 10 kg** y
  día, según gravedad leve/media/grave.
- El peso se **trunca al bloque de 10 kg inferior**: 19 kg recibe la dosis de 10 kg y
  9 kg recibe **0 gotas**. No es una fórmula por kg exactos.
- Las gotas se derivan de la concentración asumiendo **20 gotas/ml** (2,5 / 5 / 10 mg
  por gota al 5 / 10 / 20 %). La rama de mascotas asume **4,5 mg por pulverización** al 3 %.
- **No hay ninguna fuente citada** en la página. Los valores no provienen de una agencia
  oficial; coinciden en parte con calculadoras comerciales (ver `FUENTES.md`).
- **Validación ampliada:** 500 combinaciones nuevas contra el servidor, **500/500**
  exactas; **1000/1000** incluyendo las 500 del modelo (`VALIDACION-1000.md`).

---

## 2. Arquitectura del original

### 2.1 Pila técnica

| Pieza | Detalle |
|---|---|
| CMS | WordPress + WooCommerce |
| Constructor | Elementor Pro (widget `form.default`) |
| Formulario | `form_id = 6f27ddf`, `post_id = 77380` |
| JS de la calculadora | Tema hijo `elessi-theme-child`, módulo `./modules/calculadora` (bundle Browserify) |
| JS de apoyo | Plugin propio `thetree-sc/js/scripts.js` (reseñas; no interviene) |
| Endpoint | `https://thetreecbd.com/wp-admin/admin-ajax.php` |
| Acción | `elementor_pro_forms_send_form` |
| Cálculo | **PHP en el servidor** (no visible) |

Capturas guardadas:

- `child-scripts.js` — bundle del tema hijo, con el módulo de la calculadora.
- La instantánea completa del HTML (`pagina-es.html`, 455 KB) y el JS del plugin
  `scripts.js` no se incluyen en esta carpeta para mantenerla ligera; se pueden volver
  a descargar de la web original.

### 2.2 Flujo de usuario

1. **¿Qué tipo de problemas sufres?** → `leve` / `medio` / `grave`.
2. **¿Cómo te identificas?** → `masculino` / `nr` / `femenino` / `animal`.
3. Si `femenino`: **¿Estás embarazada o en lactancia?** → `si` / `no`.
   - Si `si`, el JS deshabilita «Seguir» y muestra un error. **No llega al servidor.**
4. **Peso en Kg** (input numérico, `min=0`, `max=1000`; sin `step`, admite decimales).
5. Pulsa **CALCULAR DOSIS** (`#btEnviarCalculadora`, que dispara el submit real).
6. El servidor responde con una tabla de **gotas/día** para 5 %, 10 % y 20 %
   (o **pulverizaciones/día** al 3 % si es mascota).
7. Se muestra un segundo formulario que pide **email** para enviar los resultados
   («No hagas capturas de pantalla, ¡te lo enviamos por email!»).

### 2.3 Campos que viajan en el POST

| Campo | Valor | ¿Lo usa el servidor? |
|---|---|---|
| `post_id` | `77380` | Contexto Elementor |
| `form_id` | `6f27ddf` | Contexto Elementor |
| `referer_title` | «Calculadora de dosis CBD \| The Tree CBD» | Contexto |
| `queried_id` | `77380` | Contexto |
| `form_fields[peso]` | número | **Sí** |
| `form_fields[nivel]` | `leve`/`medio`/`grave` | **Sí** |
| `form_fields[genero]` | `masculino`/`femenino`/`nr`/`animal` | **Solo distingue `animal`** |
| `form_fields[mujer]` | `si`/`no` | **No** (se ignora) |
| `form_fields[idproducto]` | «Calculadora de dosis de CBD» | Metadato |
| `form_fields[concentracion]` | vacío | **No** |
| `form_fields[errormujer]` | texto del aviso | **No** (solo cliente) |

### 2.4 El JS del cliente (lo que sí hace)

Del módulo `./modules/calculadora` (minificado en `child-scripts.js`):

- Oculta el paso de embarazo salvo que el género sea `femenino`.
- Sustituye los botones de Elementor por `#btNext` / `#btPrev` y gestiona la barra de
  progreso.
- En `submit_success`, inyecta el HTML devuelto:
  ```js
  a(".elementor-widget-form #calculadora_dosis").parent().html(o.data[1].resultat);
  a("#calculadora_dosis").toggleClass("results", true);
  a("#enviar-resultado").toggleClass("hidden", false);
  ```
- Copia `peso`, `genero` y `nivel` al formulario de email.
- Si `mujer = si`, añade el error y **bloquea** el avance; el servidor nunca lo ve.

> Consecuencia: la protección del embarazo es **solo de interfaz**. Un `POST` directo
> con `mujer=si` devuelve la misma dosis que `mujer=no` (verificado).

---

## 3. Ingeniería inversa del endpoint

### 3.1 Petición mínima que funciona

```http
POST /wp-admin/admin-ajax.php HTTP/1.1
Content-Type: application/x-www-form-urlencoded

action=elementor_pro_forms_send_form
post_id=77380
form_id=6f27ddf
form_fields[peso]=70
form_fields[nivel]=leve
form_fields[genero]=masculino
form_fields[mujer]=no
```

### 3.2 Respuesta (recortada)

```json
{"success":true,"data":{"message":"El envío se ha realizado correctamente.","data":{
 "1":{"peso":70,"nivel":"leve","genero":"masculino",
 "resultat":"<h2 class=\"h1\">Tu dosis recomendada</h2>… <th>5%</th><td>14</td> … <th>10%</th><td>7</td> … <th>20%</th><td>3</td> …"}}}}
```

- Cada envío dispara una **notificación por email** de Elementor: las peticiones tardan
  **~13-16 s**. Se paralelizó el sondeo (6 hilos) para no tardar horas.
- El endpoint **no exige nonce** en la práctica: acepta el POST directo. Esto permite
  automatizar el sondeo, pero también permite abusar del envío de correos (ver §8).

### 3.3 Cómo se obtuvo la fórmula

1. Se enviaron pesos muestreados de 1 a 500 kg, los 3 niveles y los 4 géneros.
2. Se observó que el resultado solo cambia con **peso**, **nivel** y **animal**.
3. Se detectó un patrón de **escalones de 10 kg**:
   - 15 kg → 2 gotas al 5 % (igual que 10 kg), no 3.
   - 25 kg → 4 (igual que 20), 35 → 6 (igual que 30), 199 → 38 (igual que 190).
4. Se ajustaron las constantes: gotas al 5 % = `floor(bloques × k)`, con
   `k = 2 / 3,6 / 5,2` para leve / medio / grave.
5. Se expresó en mg: `bloques × 5 / 9 / 13 mg`.
6. Se generó un modelo y se comparó con **todas** las muestras:
   **141/141 aciertos**. Después se probaron decimales (70,5 → 70) y 0 kg (0 gotas).

Scripts reproducibles en `reverse/`:

| Script | Función |
|---|---|
| `generar_casos_1000.py` | Genera las 1000 combinaciones de la validación |
| `probe_1000.py` | Valida 500 combinaciones reales con 14 hilos y reintentos |
| `evaluar_1000.js` | Ejecuta la réplica en jsdom y genera el informe de 1000 casos |

Datos: `datos/casos-1000.csv`, `datos/resultados-servidor.csv` y
`datos/validacion-1000.csv`.

> Los sondeos históricos (`probe.py`, `probe_paralelo.py`, `probe_bordes.py`,
> `probe_animal.py`, `verificar_modelo.py`, `generar_tabla.py`) y sus CSV no se incluyen
> aquí: el pipeline de 1000 casos es el que reproduce la validación final.

---

## 4. Fórmula reconstruida

> Especificación formal con firmas, dominios e implementaciones de referencia:
> **`FUNCIONES-REVERSO.md`**.

### 4.1 Pseudocódigo

```text
nivel_idx = {leve: 0, medio: 1, grave: 2}
bloques   = floor(peso / 10)          // el peso se trunca a la decena inferior
mg_dia    = bloques × (5 + 4 × nivel_idx)

# Personas (aceite sublingual, 20 gotas/ml)
gotas_5%  = floor(mg_dia / 2,5)       # 5 %  = 50 mg/ml → 2,5 mg/gota
gotas_10% = floor(mg_dia / 5)         # 10 % = 100 mg/ml → 5 mg/gota
gotas_20% = floor(mg_dia / 10)        # 20 % = 200 mg/ml → 10 mg/gota

# Mascotas (aceite al 3 %, pulverizador)
pulverizaciones_3% = max(1, floor(mg_dia / 4,5))   # 3 % = 30 mg/ml · 0,15 ml
```

### 4.2 Constantes equivalentes

| Nivel | mg por bloque de 10 kg | mg/kg real (en múltiplos de 10) | Gotas 5 % por bloque |
|---|---:|---:|---:|
| Leve | 5 mg | 0,5 mg/kg | 2 |
| Medio | 9 mg | 0,9 mg/kg | 3,6 |
| Grave | 13 mg | 1,3 mg/kg | 5,2 |

- Es una **progresión aritmética +4 mg** por nivel (5, 9, 13).
- El original **no muestra mg**, solo gotas; los mg son la magnitud subyacente.
- El redondeo es siempre **hacia abajo** (`floor`), tanto en mg→gotas como en el
  truncado del peso. Eso explica los «0 gotas» en pesos bajos y concentraciones altas.

### 4.3 Verificación de ejemplo (70 kg, leve)

```text
bloques = floor(70/10) = 7
mg_dia  = 7 × 5 = 35 mg
gotas5  = floor(35/2,5) = 14
gotas10 = floor(35/5)   = 7
gotas20 = floor(35/10)  = 3
```

Coincide exactamente con la respuesta real.

---

## 5. Variables: qué pregunta y qué usa de verdad

| Variable | Valores | ¿Se pregunta? | ¿Se usa? | Efecto |
|---|---|---|---|---|
| Peso | 0–1000 kg (decimales truncados) | Sí | **Sí** | Truncado a bloques de 10 kg |
| Nivel | leve / medio / grave | Sí | **Sí** | 5 / 9 / 13 mg por bloque |
| Género | hombre / mujer / nr / mascota | Sí | **Solo `animal`** | Cambia presentación y rama |
| Embarazo | sí / no | Solo si mujer | **No** (servidor) | Bloqueo solo en el navegador |
| Concentración | oculto, vacío | No | **No** | Devuelve siempre 5/10/20 % |
| Edad | — | **No** | — | — |
| Vía de consumo | — | **No** | — | Asume sublingual |
| Frecuencia | — | **No** | — | Texto fijo «2 o 3 tomas» |
| Tolerancia / experiencia | — | **No** | — | — |
| Peso de la mascota | mismo campo | Sí | Sí | Misma pauta, 4,5 mg/pulverización |
| Producto concreto (mg/ml) | — | **No** | — | Solo porcentajes predefinidos |

**Conclusión:** de las 4 preguntas, solo 2,5 afectan al número. Es una calculadora
peso + gravedad, no una calculadora de producto.

---

## 6. Tabla de combinaciones

La tabla completa (81 combinaciones de pesos representativos × 3 niveles, personas y
mascotas) está en **`TABLA-combinaciones.md`** y en `datos/tabla-combinaciones.csv`.

Muestra (personas, gotas/día):

| Peso | Nivel | mg/día | 5 % | 10 % | 20 % |
|---:|---|---:|---:|---:|---:|
| 9 | cualquiera | 0 | 0 | 0 | 0 |
| 10 | leve | 5 | 2 | 1 | 0 |
| 15 | leve | 5 | 2 | 1 | 0 |
| 20 | leve | 10 | 4 | 2 | 1 |
| 50 | medio | 45 | 18 | 9 | 4 |
| 70 | leve | 35 | 14 | 7 | 3 |
| 70 | grave | 91 | 36 | 18 | 9 |
| 100 | grave | 130 | 52 | 26 | 13 |
| 199 | grave | 247 | 98 | 49 | 24 |
| 500 | leve | 250 | 100 | 50 | 25 |

Mascotas (pulverizaciones/día al 3 %):

| Peso | Leve | Medio | Grave |
|---:|---:|---:|---:|
| 5 | 1 | 1 | 1 |
| 10 | 1 | 2 | 2 |
| 20 | 2 | 4 | 5 |
| 50 | 5 | 10 | 14 |
| 100 | 11 | 20 | 28 |

---

## 7. Comportamientos límite y anomalías

| Caso | Comportamiento real | Comentario |
|---|---|---|
| Peso < 10 kg (persona) | **0 gotas** en las tres concentraciones | Incluye niños de 9 kg |
| Peso 19 kg | Dosis de 10 kg | Subdosificación de hasta ~47 % |
| Peso 199 kg | Dosis de 190 kg | Mismo sesgo, ahora pequeño |
| 70,5 / 70,9 kg | Igual que 70 | Truncado, no redondeo |
| 0 kg | 0 gotas | — |
| 20 % en pesos bajos | Frecuentemente **0 gotas** | «Toma 0 gotas de 20 %» |
| Mascota < 10 kg | **1 pulverización** (mínimo) | La rama humana no tiene mínimo |
| Peso 500 kg | 100 gotas al 5 %, sin tope | No hay límite de dosis |
| `mujer=si` por POST | Resultado normal | El guard es solo cliente |
| Género hombre/mujer/nr | Idéntico | Variable decorativa |
| Decimales | Truncados | Verificado 70,5 y 70,9 |

Estas anomalías son relevantes para la comparación: no son «errores de redondeo»
menores, sino **saltos de 10 kg** en la dosis y un **cero clínico** por debajo de 10 kg.

---

## 8. Observaciones de privacidad y seguridad

- **Email obligatorio para ver el resultado completo**: el resultado se muestra en la
  página, pero el flujo empuja a introducir el correo para recibirlo. Supone captación
  de datos personales y envío de correo desde el servidor.
- **Cada cálculo genera un email** (por eso 13-16 s de latencia). Un `POST` automatizado
  puede usarse para inflar envíos; el endpoint no exige nonce.
- **El aviso de embarazo no se aplica en servidor**: si se integra esta calculadora en
  otro sitio, el bloqueo debe replicarse en backend.
- No hay almacenamiento local ni cookies funcionales asociadas al cálculo.
- No se envía edad, producto ni datos de salud más allá del nivel de gravedad.

---

## 9. Comparación con nuestra calculadora

| Dimensión | The Tree CBD | Nuestra calculadora (versión vigente) |
|---|---|---|
| Dónde calcula | Servidor PHP | Cliente, JS puro, offline |
| Entrada de peso | Truncada a bloques de 10 kg | Kg exactos |
| Pauta | 5 / 9 / 13 mg por 10 kg | mg/kg por condición × gravedad × vía |
| Nivel | 3 (leve/medio/grave) | Condición + gravedad |
| Edad | No | Sí (1–120) |
| Vía | Asume sublingual | Sublingual, vapeo, comida, infusión |
| Objetivo / reparto | No (texto fijo 2-3 tomas) | Sí (tomas y reparto) |
| Producto | 5/10/20 % fijos | % o mg/ml libres |
| Gotas/ml | 20 asumidas | 20 por defecto, editable en conversor |
| Interacciones | No | Sí (F10) |
| ADI / límites | No | Sí |
| Fuentes citadas | **Ninguna** | Sí, en la documentación del proyecto y el CHANGELOG |
| Aviso médico | Mínimo | Aviso + consentimiento |
| Historial / perfiles | No | Sí |

**Implicación para comparar:** nuestra calculadora es más granular y conservadora en
peso, pero la del original es más simple de auditar. La diferencia clave no es el
número, sino que el original **oculta** su modelo (sin mg, sin fuentes, con truncado de
10 kg). Al comparar resultados, hay que igualar el peso al bloque de 10 kg y asumir
20 gotas/ml; si no, las cifras no son comparables.

---

## 10. Confianza y límites del análisis

- **Alta** para la fórmula: 141/141 muestras exactas en la primera fase y 500/500 en la
  validación ampliada (1000/1000 con el modelo), incluidos bordes, decimales y
  500-1000 kg. El modelo predice también casos no enviados (p. ej. 250 kg).
- **Alta** para la arquitectura: código del tema y endpoint verificados.
- **Media** para el significado de las constantes: son inferidas; el PHP no es público.
  Podrían ser `5/9/13` o `0,5/0,9/1,3 mg/kg` con truncado; ambas formulaciones son
  equivalentes en el dominio observado.
- **No verificado:** cambio de comportamiento por país/idioma (se analizó `es`), cookies
  de sesión, y si el servidor guarda los envíos además de enviarlos por email.
- La calculadora puede cambiar sin aviso; la fecha de captura manda.
