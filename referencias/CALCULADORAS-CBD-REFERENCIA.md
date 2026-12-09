# Calculadoras de dosis de CBD — referencia comparada

**Fecha de captura:** 2026-12-04
**Objeto:** documentar cómo calculan la dosis seis calculadoras comerciales, como base de
comparación para nuestra propia calculadora.
**Método:** descarga del HTML, inspección del JavaScript cuando es público y reproducción
de las fórmulas capturadas. No se han validado clínicamente: se documenta **lo que hace
cada web**, no lo que sería correcto desde el punto de vista médico.

> Aviso: este documento no es consejo médico. Las fórmulas de terceros se reproducen
> únicamente con fines de ingeniería inversa y comparación.

---

## 1. Resumen

| Calculadora | ¿Usa peso? | ¿Usa gravedad? | ¿Usa concentración? | Salida | Fórmula pública | Valoración |
|---|---|---|---|---|---|---|
| **The Tree CBD** | Sí, en bloques de 10 kg | Sí (leve/medio/grave) | Sí (5/10/20 %) | Gotas/día o pulverizaciones | No (servidor) | Reconstruida y validada 1000/1000 |
| **Eurogrow** | Sí | Sí, pero **invertida** | Sí (5/10/15 %) | Gotas/día | Sí (JS) | Arbitraria; el propio código dice «valores de ejemplo» |
| **Arkano CBD** | No | No | Sí | mg totales, mg/ml, mg/gota | Sí (JS) | Solo convierte concentración; no calcula dosis |
| **myCBD** | Sí | No | Sí (3/6/10/20 %) | Gotas/día (mín.–máx.) | Sí (JS) | Fórmula sin base farmacológica; crece con la concentración |
| **Cibdol** | No | No | Sí, pero por etiqueta | Pauta de etiqueta (gotas, cápsulas, gomas) | No (selección) | La más honesta: no inventa una dosis por peso |
| **Naturecan** | Sí, en tabla | Sí (1–4) | Implícita en el producto | Gotas según tabla | No | Tabla estática, no calculadora interactiva |

**Conclusión rápida:** tres de las seis calculadoras (The Tree, myCBD y Eurogrow)
calculan gotas a partir del peso; Eurogrow lo hace con una fórmula que da **más gotas a
quien declara menos gravedad**. Arkano no calcula dosis; Cibdol y Naturecan se apoyan en
la etiqueta o en una tabla. No hay consenso: para 70 kg y gravedad media, la
recomendación va de **36 mg/día** (Cibdol) a **350 mg/día** (Eurogrow al 10 %).

---

## 2. The Tree CBD (la ya estudiada)

- **URL:** <https://thetreecbd.com/es/calculadora-dosis-cbd>
- **Implementación:** formulario de Elementor Pro; el cálculo ocurre en el servidor
  (`POST` a `admin-ajax.php`, acción `elementor_pro_forms_send_form`).
- **Entradas:** peso (0–1000 kg, admite decimales), nivel (leve/medio/grave), género
  (masculino/femenino/nr/animal) y embarazo (sí/no).
- **Variables reales:** peso, nivel y `genero === 'animal'`. El género no cambia la
  dosis; el embarazo solo se bloquea en el cliente y el servidor lo ignora.
- **Fórmula reconstruida:**

```text
bloques = floor(peso / 10)
mgDia   = bloques × (5 + 4 × {leve:0, medio:1, grave:2})   // 5, 9, 13 mg por bloque
gotas   = { 5%: floor(mgDia/2,5), 10%: floor(mgDia/5), 20%: floor(mgDia/10) }
mascota = max(1, floor(mgDia/4,5)) pulverizaciones al 3 %
```

- **Detalles:** el peso se trunca a la decena inferior (19 kg = dosis de 10 kg; 9 kg =
  0 gotas en personas). No hay tope: 1000 kg leve = 500 mg/día = 200 gotas al 5 %.
- **Validación:** 1000/1000 combinaciones (500 reales + 500 del modelo). Ver
  `thetree/ANALISIS.md`, `thetree/FUNCIONES-REVERSO.md` y `thetree/VALIDACION-1000.md`.
- **Valoración:** fórmula opaca, sin fuente citada, con truncamiento en bandas de 10 kg
  que no tiene justificación clínica. Es, aun así, la única de las estudiadas que se ha
  validado exhaustivamente contra el servidor.

---

## 3. Eurogrow

- **URL:** <https://eurogrow.es/blog/calculadora-cbd-n835>
- **Implementación:** tres pasos en el navegador. El JS está en
  `themes/specialdev204-bootstrap/.../script_tabla.js` (capturado en
  `evidencias-calculadoras/eurogrow-tabla.js`).
- **Entradas:** gravedad (Leves/Medios/Graves), género (Hombre/Mujer/Prefiero no
  responder/Mascota) y peso.
- **Fórmula (personas):**

```js
factor = { Leves: 1.5, Medios: 1.0, Graves: 0.5 }[gravedad]
gotas5  = peso × factor × 1.5
gotas10 = peso × factor × 1.0
gotas15 = peso × factor × 0.5
```

- **Fórmula (perros):** `mg = peso × {Leves:0.2, Medios:0.4, Graves:0.6}`.
- **Detalles:** no redondea; puede devolver medias gotas (p. ej. 52,5). No valida peso
  negativo ni cero. El género no se usa. El propio comentario del código dice
  *«Estos son valores de ejemplo»*.
- **Ejemplo (70 kg, medio):** 105 gotas/día al 5 %, 70 al 10 %, 35 al 15 %.
- **Ejemplo (70 kg, leve):** 157,5 / 105 / 52,5 gotas/día. **Más** que en gravedad
  grave (52,5 / 35 / 17,5), porque el factor de gravedad está invertido.
- **Valoración:** no es una pauta farmacológica; es una fórmula de ejemplo con la
  gravedad invertida. Las cifras resultantes son muy altas (262–525 mg/día a 70 kg).

---

## 4. Arkano CBD

- **URL:** <https://arkanocbd.com/calculadora-gotas-cbd/>
- **Implementación:** HTML + JS inline (capturado en
  `evidencias-calculadoras/arkanocbd-inline.js`).
- **Entradas:** concentración de CBD (%), tamaño del frasco (ml) y gotas por ml.
- **Fórmulas:**

```text
mg/ml      = % × 10
mg totales = mg/ml × ml
mg/gota    = mg/ml ÷ gotas/ml
```

- **Ejemplo (10 %, 10 ml, 20 gotas/ml):** 100 mg/ml; 1000 mg totales; 5 mg/gota.
- **Detalles:** el resultado es una **conversión de concentración**, no una dosis. La
  propia herramienta lo dice: «No establece dosis ni recomendaciones de consumo».
- **Contradicción:** el texto SEO de la página describe un cálculo por peso y gravedad
  («indica si es persona o mascota, nivel de molestia, peso…»), pero la calculadora
  incrustada no hace nada de eso. Es un caso claro de texto comercial que promete más
  de lo que la herramienta ejecuta.
- **Valoración:** útil como conversor; inútil como calculadora de dosis. Su transparencia
  al afirmar que no recomienda dosis es un punto a favor.

---

## 5. myCBD

- **URL:** <https://www.mycbd.es/calculadora-dosis-cbd/>
- **Implementación:** WordPress + jQuery; el JS está en
  `themes/mycbd/assets/js/calculadora.js` (capturado en
  `evidencias-calculadoras/mycbd-calculadora.js`).
- **Entradas:** solo peso (entero, `maxlength=3`; el teclado bloquea decimales).
- **Fórmulas (por dosis, para cada concentración):**

```js
min = Math.round((peso / 2) / concentracion)
max = Math.round(peso / concentracion)
totalDiario = min × 3  y  max × 3
```

- **Ejemplo (70 kg):**

| Concentración | Gotas/dosis (mín.–máx.) | Gotas/día (mín.–máx.) | mg/día estimados* |
|---|---:|---:|---:|
| 3 % | 12–23 | 36–69 | 27–52 mg |
| 6 % | 6–12 | 18–36 | 27–54 mg |
| 10 % | 4–7 | 12–21 | 60–105 mg |
| 20 % | 2–4 | 6–12 | 60–120 mg |

\* Asumiendo 20 gotas/ml y 1 % = 10 mg/ml (0,75 / 1,5 / 5 / 10 mg por gota).

- **Detalles:** no usa gravedad, género ni embarazo. La fórmula hace que la dosis en mg
  **aumente** con la concentración, cuando lo esperable sería que se mantuviera o que
  bajara el número de gotas para igualar los mg. No hay redondeo a gotas enteras más
  allá de `Math.round`; el resultado puede ser 0 en pesos bajos.
- **Valoración:** fórmula sin base farmacológica conocida; el cociente peso/% no tiene
  unidades con sentido. Es, sin embargo, transparente y reproducible.

---

## 6. Cibdol

- **URL:** <https://www.cibdol.com/es/tools/calculadora-de-concentracion-y-dosis>
- **Implementación:** selector de cantidad diaria; no pide peso. Muestra la pauta
  impresa en la etiqueta del producto Cibdol cuya concentración más se acerca.
- **Entradas:** mg de CBD al día deseados (aprox. 18–192 mg).
- **Lógica:** no hay fórmula por peso; se elige la etiqueta más cercana. Todas las
  etiquetas de aceite son «3–4 gotas, 3 veces al día»; la concentración determina los
  mg/día. Ejemplo: 36 mg/día → aceite al 10 %, 3 gotas × 3 al día (4 mg/gota).
- **Detalles:** también muestra equivalencias en cápsulas y gominolas. Cita la
  recomendación de la FSA británica de no superar 10 mg/día en adultos sanos y advierte
  de interacciones, embarazo/lactancia y menores de 18.
- **Valoración:** la más honesta del grupo: no finge personalizar por peso, se apoya en
  la etiqueta y explicita que no es consejo personalizado.

---

## 7. Naturecan España

- **URL:** <https://www.naturecan.es/pages/calculadora-dosis-cbd>
- **Implementación:** página de guía con una tabla estática peso × intensidad (1–4);
  no hay una fórmula interactiva en el HTML capturado.
- **Entradas:** peso y grado de molestia (1–4), y producto.
- **Lógica:** tabla de gotas por producto. Ejemplo declarado: 60 kg con intensidad 3 →
  5 gotas. Recomienda empezar por 20 mg e ir subiendo. Para mascotas: 0,25 mg/kg los
  primeros días y luego 0,5 mg/kg, con control veterinario.
- **Detalles:** no se puede reconstruir una función única porque la tabla depende del
  producto y no se publica la correspondencia exacta gota/mg.
- **Valoración:** material divulgativo, no calculadora. La recomendación de inicio a
  20 mg y la titulación son más prudentes que las fórmulas de Eurogrow o myCBD.

---

## 8. Comparación de entradas y salidas

| Dimensión | The Tree | Eurogrow | Arkano | myCBD | Cibdol | Naturecan |
|---|---|---|---|---|---|---|
| Peso | Sí (0–1000) | Sí | No | Sí (entero) | No | Sí (tabla) |
| Gravedad | Sí (3) | Sí (3, invertida) | No | No | No | Sí (1–4) |
| Concentración | Sí (5/10/20 %) | Sí (5/10/15 %) | Sí | Sí (3/6/10/20 %) | Sí (5–40 %) | Implícita |
| Género | Solo `animal` | No | No | No | No | No |
| Embarazo | Bloqueo cliente | No | No | No | Aviso | Aviso |
| Mascotas | Sí (3 %, spray) | Sí (perro, mg/kg) | No | No | No | Sí (perro/gato) |
| Salida | Gotas/día | Gotas/día | mg totales, mg/ml, mg/gota | Gotas/día (mín.–máx.) | Pauta de etiqueta | Gotas (tabla) |
| Muestra mg | No | No | Sí | No | Sí | Parcial |
| Redondeo | `floor` | Ninguno | 2 decimales | `Math.round` | Etiqueta | Tabla |
| Fórmula pública | No | Sí | Sí | Sí | No | No |
| Fuente citada | No | No | No | No | FSA (límite) | No |

---

## 9. Mismo caso, seis respuestas

Caso: **70 kg, gravedad media, aceite al 10 %** (20 gotas/ml; 5 mg/gota).

| Calculadora | Resultado | mg/día estimados | Comentario |
|---|---:|---:|---|
| The Tree | 12 gotas/día | 63 mg objetivo (12 gotas ≈ 60 mg) | 7 bloques × 9 mg; el `floor` deja 3 mg sin repartir |
| Eurogrow | 70 gotas/día | 350 mg | 70 × 1,0 × 1,0 |
| myCBD | 12–21 gotas/día | 60–105 mg | `round(35/10)` a `round(70/10)`, ×3 |
| Cibdol | 3 gotas × 3/día | 36 mg | etiqueta al 10 % |
| Naturecan | ~5 gotas (ejemplo 60 kg) | no publicado | tabla estática |
| Arkano | no calcula dosis | — | solo 100 mg/ml, 5 mg/gota |

La horquilla va de **36 a 350 mg/día** para la misma persona y el mismo producto. Eso
no es una diferencia de precisión: es la prueba de que estas herramientas no comparten
un modelo. Cualquier calculadora que presente una cifra única como «tu dosis» está
ocultando esa variabilidad.

---

## 10. Lo que enseñan estas calculadoras

1. **El peso no basta.** The Tree lo trunca en bandas de 10 kg; myCBD lo usa como
   numerador de un cociente arbitrario; Eurogrow lo multiplica por un factor inventado.
   Ninguna justifica la relación mg/kg.
2. **La gravedad es un proxy burdo.** En Eurogrow está invertida; en The Tree cambia
   la dosis en pasos de 4 mg por bloque; en myCBD ni existe.
3. **La concentración es la variable mejor tratada.** Arkano y Cibdol la convierten
   correctamente; The Tree y myCBD la usan para repartir gotas, pero no muestran los mg.
4. **Nadie muestra incertidumbre.** Todas dan una cifra (o un par mín./máx.) sin margen
   de error, sin advertir de la variabilidad individual y sin citar estudios.
5. **La transparencia no garantiza calidad.** Eurogrow y myCBD publican su JS, pero sus
   fórmulas son las más arbitrarias; The Tree lo oculta y aun así es reproducible.
6. **El límite de seguridad no es una dosis.** Cibdol cita los 10 mg/día de la FSA como
   referencia, pero su selector llega a 192 mg/día. Es una tensión que conviene mostrar
   al usuario, no esconder.

---

## 11. Recomendaciones para nuestra calculadora

- **Mostrar mg, no solo gotas.** La gota depende del gotero; los mg son la unidad
  comparable. Si se muestran gotas, indicar la equivalencia usada (20 gotas/ml) y que
  puede variar.
- **Pedir la concentración y el volumen del frasco.** Sin eso, el número de gotas no
  significa nada.
- **Dar un rango, no una cifra única.** Rango de inicio prudente + techo orientativo,
  con una nota de que la respuesta individual varía.
- **No usar bandas de 10 kg.** Si se usa el peso, que sea como factor secundario y con
  una función continua, nunca con truncamientos que crean saltos.
- **No invertir la gravedad.** Más gravedad no puede significar menos dosis.
- **Preguntar edad, embarazo/lactancia, medicación y patología hepática.** Son los
  factores que de verdad contraindican o obligan a precaución.
- **Separar personas y mascotas.** No reutilizar la misma fórmula; en mascotas el THC
  es tóxico y las dosis no son trasladables.
- **Citar la fuente del límite de seguridad** (FSA 10 mg/día; EFSA 2 mg/día provisional)
  y explicar que no son dosis terapéuticas.
- **No hacer claims terapéuticos.** «Alivio», «ansiedad», «dolor» como indicación
  convierten el producto en medicamento a efectos legales.
- **Enlazar a la guía `GUIA-CBD-2026.md`** para que el usuario entienda el contexto.

---

## 12. Límites de este documento

- Las fórmulas se capturaron el 2026-12-04; pueden cambiar sin aviso.
- **myCBD** se capturó de una copia archivada (2024) porque el sitio bloquea la descarga
  directa; el JS es el de esa versión y puede haber cambiado. **Naturecan** se capturó
  de una copia archivada (2025); la página actual puede variar.
- No se ha hecho una validación clínica de ninguna calculadora: se compara su
  implementación, no su acierto terapéutico.
- En The Tree sí se validó contra el servidor (1000/1000). En las demás se reproduce el
  JS o el texto público, no el resultado de un servidor privado.
- Las estimaciones de mg/día asumen 20 gotas/ml y 1 % = 10 mg/ml. Cibdol usa gotas de
  ~0,04 ml (4 mg/gota al 10 %), no 0,05 ml; se indica en su apartado.
- Naturecan no publica la correspondencia exacta gota/mg de su tabla; no se inventa.

---

## 13. Evidencias capturadas

| Archivo | Contenido | SHA-256 (16) |
|---|---|---|
| `evidencias-calculadoras/eurogrow-tabla.js` | JS de la calculadora de Eurogrow | `30195a73e1aa0e65` |
| `evidencias-calculadoras/mycbd-calculadora.js` | JS de la calculadora de myCBD | `647a80302069d3bc` |
| `evidencias-calculadoras/arkanocbd-inline.js` | JS inline del conversor de Arkano | `5b6f2d7296b41384` |
| `thetree/` | Análisis, JS, réplica y validación de The Tree | — |

---

## 14. Fuentes

- The Tree CBD. *Calculadora de dosis CBD*. <https://thetreecbd.com/es/calculadora-dosis-cbd>
- Eurogrow. *Calculadoras de CBD*. <https://eurogrow.es/blog/calculadora-cbd-n835>
- Arkano CBD. *Calculadora CBD*. <https://arkanocbd.com/calculadora-gotas-cbd/>
- myCBD. *Calculadora CBD*. <https://www.mycbd.es/calculadora-dosis-cbd/>
- Cibdol. *Calculadora de concentración y dosis*. <https://www.cibdol.com/es/tools/calculadora-de-concentracion-y-dosis>
- Naturecan España. *Calculadora de dosis de CBD*. <https://www.naturecan.es/pages/calculadora-dosis-cbd>

**Documento relacionado:** `GUIA-CBD-2026.md` — contexto científico, legal y de
seguridad para interpretar estas cifras.
