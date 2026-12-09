# Investigación — pauta de tomas y factor entre vías

**Fecha:** 2026-12-02
**Motivo:** las dos deudas anotadas al cerrar F02 en `PLAN.md`.
**Pregunta:** ¿cómo resuelven otros sistemas (clínicos, calculadoras y apps) el reparto de
tomas y la conversión entre vías de administración?

---

## 1. Deuda 1 — el reparto en 3 tomas es fijo

### El problema estructural

Nuestra app **calcula primero un total diario** y luego lo divide entre 3. Casi todos los
sistemas hacen lo contrario: **determinan la dosis de una toma** y después la repiten *N*
veces al día. El 3 no es arbitrario por capricho, sino porque invertimos el orden: al partir
de un total diario, el número de tomas queda como divisor y no como decisión clínica.

Esto importa porque la duración del efecto varía de 1–3 h (vapeo) a 4–8 h (oral). Con un
divisor fijo, las vías cortas quedan con huecos.

### Qué hacen los sistemas consultados

| Sistema | Tipo | Tomas/día | Cómo lo decide |
|---|---|---|---|
| **Epidiolex** (ficha FDA) | medicamento | **2 exactas** (BID) | semivida y perfil pk; dosis fija por kg |
| **Revisión clínico-farmacológica de la FDA** | regulatorio | 2 | «aceptable desde el punto de vista de la farmacología clínica» |
| **Utah DHHS** (guía de uso) | guía estatal | **2–3** | «la mayoría dosifica por vía oral 2 a 3 veces al día», dividido BID–TID |
| **Canadian Pharmacists Association** | guía profesional | **2–3** | fija primero la dosis única; «repetir esa dosis 2 o 3 veces al día según necesidad» |
| **Leafreport** (calculadora) | consumidor | **2–3** | «repetir la dosis dos o tres veces al día» |
| **Azarius** (calculadora) | consumidor | **1–2** | según el objetivo declarado |
| **Natural Ways / MySupply** | consumidor | 1–2 / 2 | según objetivo (sueño 1, ansiedad 2) |
| **Cannetics** (calculadora) | consumidor | no fija | da dosis ajustada por vía, sin horario |
| **CannNotes** (app) | diario | **ninguna** | registra sesiones y *calcula la duración que tú tienes* por vía |
| **Releaf / Doser** (apps) | diario | **ninguna** | registro + análisis de qué funcionó |

### Qué dicen los datos

- **Nadie usa un 3 fijo.** El rango dominante es **2–3**, con 2 (BID) como mínimo clínico.
- **La secuencia es siempre la misma**: establecer la dosis de *una* toma → repetirla 2–3
  veces → ajustar según respuesta. La CPhA lo dice de forma explícita: se titula una dosis
  única, a menudo nocturna, y solo cuando está establecida se repite.
- **Las apps serias no prescriben frecuencia**: registran lo que haces y deducen tu duración
  real por vía. Es la única forma honesta de resolverlo sin datos individuales.

### Conclusión

La deuda no se arregla cambiando un 3 por un 4. Se arregla **invirtiendo el orden de salida**:

> Dosis por toma = cifra principal. Total diario = dosis por toma × N (N = 2–3, elegido por
> el usuario u objetivo). El reparto horario se propone, no se impone.

Eso es exactamente lo que ya tenía planificado **F08** (objetivo → horario y reparto), así
que la deuda no requiere una fase nueva: confirma el diseño de F08 y le da prioridad sobre
F09.

---

## 2. Deuda 2 — el factor entre vías (sublingual 1,0 / oral 2,0 / vapeo 0,5)

### Qué hacen los sistemas consultados

| Sistema | ¿Ajusta por vía? | Cómo |
|---|---|---|
| **Cannetics** | **sí, agresivo** | `dosis ÷ biodisponibilidad`: 25 mg base por gominolas al 15 % → **167 mg** (×6,7) |
| **Nuestra calculadora** | sí, suave | sublingual 1,0 · oral 2,0 · vapeo 0,5 |
| **Azarius** | **no** | solo calcula sublingual; publica la biodisponibilidad como información |
| **Leafreport / Natural Ways / MySupply** | **no** | una sola cifra, se ignora la vía |
| **Epidiolex** | **no aplica** | solo existe en solución oral |

Es decir: la mayoría **no ajusta nada**, una minoría ajusta con fuerza, y nosotros quedamos
en un término medio sin justificación explícita. Ese es el problema real: no es que el 2,0
sea erróneo, es que no estaba derivado de nada.

### Qué dicen los datos

Dos fuentes independientes convergen en la **relación entre vía oral e inhalada**:

- **Farmacocinética del CBD**: biodisponibilidad inhalada ≈31 % (Millar 2018) frente a oral
  ≈6 % en ayunas (Perucca & Bialer 2020) → cociente **≈5,2**.
- **Literatura de equivalencia de THC**: «1 mg de THC oral es farmacocinéticamente
  equivalente a **5,71 mg** de THC inhalado» (informe de equivalencia por porción y dosis;
  recogido también por la propuesta de «unidad estándar de THC», Freeman & Lorenzetti 2020)
  → cociente **≈5,7**.

Dos cannabinoides distintos, dos métodos distintos, mismo resultado: **oral ≈ 5× inhalado**.

### El punto débil real

Nuestro reparto **oral : vapeo = 4 : 1** está por debajo de ese 5–5,7. Es decir, pedimos
*menos* mg orales de los que tocarían para igualar el vapeo: en la dirección segura, pero
incoherente.

El problema no está ahí, sino en el par **sublingual 1,0 / oral 2,0**. El ensayo cruzado de
2024 (Johnson et al.) no encontró diferencias plasmáticas entre gotas y cápsulas con aceites
comerciales. Si sublingual ≈ oral, mantener 1,0 frente a 2,0 es donde se concentra el error.

### Reconciliación

Hay un modelo que encaja con **todo** lo anterior a la vez:

| Modelo | sublingual | oral | vapeo | oral : vapeo | ¿Coherente con la evidencia? |
|---|---|---|---|---|---|
| **Actual** | 1,0 | 2,0 | 0,5 | 4,0 | oral:vapeo bajo; sublingual vs oral sin respaldo |
| **A · conservador** | 1,0 | 1,3 | 0,25 | 5,2 | ✅ todo encaja |
| **B · estricto** | 1,0 | 1,0 | 0,19 | 5,2 | ✅ todo encaja, sin margen |
| **C · Cannetics** | ÷0,25 | ÷0,10 | ÷0,45 | 4,5 | ✅ pero multiplica cifras por 4–10 |

**Modelo A** deja: gotas y cápsulas casi iguales (1,0 vs 1,3, margen por la variabilidad de
la deglución), y el vapeo en la cuarta parte. El cociente oral:vapeo queda en 5,2, que es
exactamente `31 % / 6 %`.

### Impacto sobre las cifras (ansiedad, 70 kg, moderada)

| Vía | Actual | Modelo A | Modelo B |
|---|---|---|---|
| Sublingual | 35,0 mg | 35,0 mg | 35,0 mg |
| Comida / infusión | 70,0 mg | 45,5 mg | 35,0 mg |
| Vapeo | 17,5 mg | 8,8 mg | 6,7 mg |

Referencia: la ADI de la FSA para 70 kg son **10,5 mg/día**.

### Lo que revela el cálculo

Traducir cada recomendación a **mg realmente absorbidos** hace visible el desajuste. Con los
factores actuales, para la misma persona (ansiedad, 70 kg):

| Vía | Dosis que recomienda la app | Absorbido si sublingual ≈ oral (BA 6 %) | Absorbido si sublingual rinde 20 % |
|---|---|---|---|
| Sublingual | 35,0 mg | 2,1 mg | 7,0 mg |
| Comida / infusión | 70,0 mg | 4,2 mg | 4,2 mg |
| Vapeo | 17,5 mg | **5,4 mg** | **5,4 mg** |

Si el ensayo de 2024 acierta —y para aceites comerciales es la evidencia más directa que
tenemos—, **el vapeo recibe 2,6 veces más CBD absorbido que el sublingual**, aunque la
interfaz lo presente como «la mitad de dosis». La vía que la app propone como primera opción
sería, en efecto real, la más floja de las tres.

Eso no es un matiz de precisión: es la recomendación principal funcionando al revés de lo que
sugiere la interfaz. Y explica por qué el factor 2,0 nunca acababa de cuadrar.

### Conclusión

El modelo A es el que mejor se sostiene y el más fácil de explicar: *«las gotas y las
cápsulas se parecen mucho; el vapeo es unas cinco veces más eficiente por miligramo»*.
Cambia dos constantes y una frase.

Con el modelo A las tres vías quedan aproximadamente **igualadas en CBD absorbido**
(2,1 / 2,7 / 2,7 mg con las mismas hipótesis de la tabla anterior), y el oral conserva un 30 %
de margen por su mayor variabilidad. Es la primera vez que las cifras de la app cuentan una
historia coherente de principio a fin.

---

## 3. Qué recomiendo

1. **F08 antes que F09.** Invertir la salida a «dosis por toma + 2–3 veces al día» resuelve
   la deuda 1 sin inventar nada y sin nueva fase.
2. **Adoptar el modelo A de factores** al mismo tiempo que F08, porque cambia las cifras y
   conviene hacerlo en un solo salto de versión, no en dos.
3. **Añadir a la ficha de la vía (F02) una línea de reparto**: «cada X h» derivado de la
   duración, en lugar de dejar el 3 mudo.
4. **No copiar a Cannetics.** Dividir por biodisponibilidad absoluta produce cifras 6–7×
   mayores y una falsa sensación de precisión: la biodisponibilidad individual varía tanto
   que el resultado no es más exacto, solo más grande.

---

## 4. Fuentes

**Clínicas y regulatorias**

- FDA. *EPIDIOLEX (cannabidiol) oral solution — prescribing information*, 2018.
  <https://www.accessdata.fda.gov/drugsatfda_docs/label/2018/210365lbl.pdf>
- FDA. *Clinical Pharmacology Review, NDA 210365* (dosis dos veces al día «aceptable desde el
  punto de vista de la farmacología clínica»).
  <https://www.accessdata.fda.gov/drugsatfda_docs/nda/2018/210365Orig1s000ClinPharmR.pdf>
- Utah Department of Health and Human Services. *General Use Guidelines* (2–3 veces al día,
  dividido BID–TID).
  <https://medicalcannabis.utah.gov/evidence-based-guidelines/general-use-guidelines/>
- Canadian Pharmacists Association. *Cannabis for Medical Purposes: How to help patients find
  a safe and effective dose* (titular dosis única; repetir 2–3 veces/día).
  <https://www.pharmacists.ca/cpha-ca/assets/File/education-practice-resources/Cannabis%20Dosing%20and%20Titrating%20Final_web.pdf>

**Farmacocinética**

- Millar SA et al. *A Systematic Review on the Pharmacokinetics of Cannabidiol in Humans*.
  Front Pharmacol, 2018. <https://pmc.ncbi.nlm.nih.gov/articles/PMC6275223/>
- Perucca E, Bialer M. *Critical Aspects Affecting Cannabidiol Oral Bioavailability and
  Metabolic Elimination*. CNS Drugs, 2020. <https://doi.org/10.1007/s40263-020-00741-5>
- Johnson DA et al. *Cannabidiol Oil Ingested as Sublingual Drops or Within Gelatin Capsules
  Shows Similar Pharmacokinetic Profiles in Healthy Males*. Cannabis Cannabinoid Res, 2024.
  <https://doi.org/10.1089/can.2023.0117>
- Freeman TP, Lorenzetti V. *'Standard THC units': a proposal to standardize dose across all
  cannabis products and methods of administration*. Addiction, 2020.
  <https://pubmed.ncbi.nlm.nih.gov/31606008/>

**Equivalencia entre vías**

- *Marijuana Equivalency in Portion and Dosage* — informe de equivalencia farmacocinética
  encargado por una autoridad estatal: 1 mg de THC oral ≡ 5,71 mg inhalado.

**Calculadoras y apps comparadas**

- Cannetics, *Methodology* — `dosis ajustada = dosis base ÷ biodisponibilidad`.
  <https://www.cannetics.com/methodology>
- Azarius, *CBD Oil Dosage Calculator* — solo sublingual; biodisponibilidad por vía como
  información, sin corrección. <https://www.azarius.com/tools/cbd-oil-dosage-calculator>
- Leafreport, *CBD Dosage Calculator* — «repetir dos o tres veces al día».
  <https://www.leafreport.com/tools/cbd-dosage-calculator>
- CannNotes (app de diario) — duración de acción por vía calculada a partir de tus registros.
  <https://play.google.com/store/apps/details?id=com.cannnotes.app>
- Releaf App, Doser — registro de sesiones y análisis de resultados, sin pauta fija.

---

## 5. Límites de esta investigación

- No es una revisión sistemática: son búsquedas dirigidas con verificación de las fuentes
  primarias cuando estaban disponibles.
- Las cifras de biodisponibilidad sublingual siguen siendo el punto más flojo de la
  literatura. Por eso el modelo A la deja en 1,0 como referencia y no le atribuye un
  porcentaje propio.
- **La conclusión del §2 depende de esa asunción.** Si el sublingual rindiera realmente un
  20 %, el orden de las vías volvería a cambiar y el modelo A dejaría al sublingual como la
  vía más potente. Lo que no depende de ninguna asunción es el desajuste oral:vapeo de 4:1
  frente al 5:1 que dan las dos fuentes independientes.
- Los rangos de biodisponibilidad de las calculadoras comerciales (13–35 % sublingual,
  31–56 % inhalada) son más amplios que los de la literatura revisada y no siempre citan
  fuente. No se han usado como base.
