# ¿De dónde salen los valores de The Tree CBD?

**Respuesta corta:** no se citan en la página. No hay referencia a ninguna agencia,
estudio ni ficha técnica. Los números son compatibles con una **pauta comercial
casera**, con un único punto de contacto claro con las calculadoras comerciales
habituales (1,3 mg/kg para el nivel grave). El resto (5 y 9 mg por 10 kg, truncado a
bloques de 10 kg) no coincide con ninguna fuente normativa.

---

## 1. Lo que dice la propia página

Revisado el HTML completo y el texto visible:

- No hay sección de «fuentes», «bibliografía» ni «referencias».
- No se menciona OMS, FDA, EMA, AEMPS, EFSA ni ningún estudio.
- Solo hay una frase genérica: «La cantidad ideal depende de factores como el porcentaje
  de CBD o el peso de la persona».
- No se explica la fórmula, ni se muestran mg, ni se justifican las 2-3 tomas.

Por tanto, cualquier atribución a una agencia sería una suposición. Lo que sigue es la
comparación con las referencias públicas disponibles.

---

## 2. Constantes reconstruidas

| Constante | Valor inferido | ¿De dónde puede venir? |
|---|---|---|
| Pauta por gravedad | 5 / 9 / 13 mg por 10 kg/día | Progresión +4; el 13 coincide con «fuerza alta» comercial |
| Equivalente por kg | 0,5 / 0,9 / 1,3 mg/kg/día | Solo exacto en múltiplos de 10 kg |
| Truncado del peso | bloques de 10 kg hacia abajo | No aparece en ninguna fuente; decisión de implementación |
| Gotas por ml | 20 | Convención habitual de cuentagotas |
| mg por gota 5/10/20 % | 2,5 / 5 / 10 mg | Aritmética: 50/100/200 mg/ml ÷ 20 gotas/ml |
| mg por pulverización 3 % | 4,5 mg | **Suposición**: 30 mg/ml × 0,15 ml por pulverización |
| Tomas | 2 o 3 al día | Recomendación genérica, no calculada |

---

## 3. Comparación con referencias públicas

### 3.1 Uso humano

| Referencia | Dosis | Equivalente en un adulto de 70 kg | Relación con The Tree |
|---|---|---|---|
| **Epidiolex (FDA, ficha oficial)** — inicio | 2,5 mg/kg cada 12 h = **5 mg/kg/día** | 350 mg/día | The Tree da 35 mg (leve): **10× menos** |
| **Epidiolex** — mantenimiento | 5 mg/kg cada 12 h = **10 mg/kg/día** | 700 mg/día | The Tree grave: 91 mg → **7,7× menos** |
| **Epidiolex** — máximo | 10 mg/kg cada 12 h = **20 mg/kg/día** | 1 400 mg/día | The Tree grave: **15× menos** |
| **Daily CBD (calculadora comercial ES)** — baja/media/alta | **2 / 7 / 13 mg por 10 kg** (0,2 / 0,7 / 1,3 mg/kg) | 14 / 49 / 91 mg | El nivel **grave = 1,3 mg/kg coincide exactamente**; leve y medio son más altos (0,5 y 0,9) |
| **Leafreport** — síntomas leves | ~15-17 mg a 68 kg (≈0,22-0,25 mg/kg) | ~15-17 mg | The Tree leve (35 mg) es ~2× más alto |
| **Healthline** — revisión 2021 | 10-900 mg/día en estudios | — | The Tree (14-91 mg típicos) cae en la franja baja |
| **Medical News Today** | Solo Epidiolex tiene posología oficial; 5-900 mg/día en literatura | — | The Tree no es una referencia clínica |
| **FSA (Reino Unido)** — límite para adultos sanos | **10 mg/día** | 10 mg/día | The Tree lo alcanza a los 20 kg en nivel leve (10 mg) y lo supera a partir de 30 kg (15 mg) |

**Lectura:** la pauta de The Tree es **4-10 veces inferior** a la de Epidiolex y está en
la franja baja de las calculadoras comerciales. No es una pauta clínica, sino de
«bienestar». El único número que calca una referencia comercial es el 13 mg/10 kg del
nivel grave; el 5 y el 9 no aparecen en las fuentes consultadas.

### 3.2 Uso veterinario

| Referencia | Dosis | Comentario |
|---|---|---|
| **The Tree (reconstruido)** | 0,33 / 0,6 / 0,87 mg/kg/día (si 1 pulverización = 4,5 mg) | Dentro del rango bajo |
| **cbd360 (guía comercial)** | 0,1-0,5 mg/kg/día | The Tree grave queda por encima |
| **Health Canada (comité 2022, citado por Dr. Fossum)** | 0,2-2 mg/kg cada 12 h (0,4-4 mg/kg/día) | The Tree dentro del rango |
| **Cornell (Gamble et al., 2018)** | 2 mg/kg cada 12 h (4 mg/kg/día) | The Tree muy por debajo |
| **Dr. Fossum** | 2 mg/kg de extracto cada 12 h la primera semana | Depende del extracto, no del CBD puro |

No hay una posología veterinaria oficial para CBD; las cifras son de estudios o de
etiquetas. La rama de mascotas de The Tree es plausible pero **no cita nada**, y su
conversión a «pulverizaciones» depende de un volumen de 0,15 ml que no se explica.

---

## 4. ¿Es una copia de otra calculadora?

Hay un paralelismo fuerte con **Daily CBD**:

- Daily CBD publica 2 / 7 / 13 mg por 10 kg (0,2 / 0,7 / 1,3 mg/kg).
- The Tree usa 5 / 9 / 13 mg por 10 kg.
- El **13 coincide**; el 2 y el 7 no.

Posibilidades:

1. **Adaptación** de la tabla de Daily CBD sustituyendo 2→5 y 7→9 para suavizar la
   progresión (5, 9, 13 es una serie +4).
2. **Pauta propia** construida sobre la idea de «1,3 mg/kg = alta» y dos escalones
   inventados.
3. **Copia de otra fuente** que no hemos localizado con esos valores exactos.

No se ha encontrado ninguna página que use exactamente 5/9/13 mg por 10 kg. Tampoco se
ha encontrado el código PHP (el plugin es propio y no es público).

---

## 5. ¿Usa datos estándar o se los inventa?

| Elemento | Veredicto |
|---|---|
| 20 gotas/ml | **Estándar de facto** en aceites de CBD; no es una norma oficial pero es la convención más extendida |
| 2,5 / 5 / 10 mg por gota | **Aritmética correcta** si se acepta 20 gotas/ml y 5/10/20 % |
| 5 / 9 / 13 mg por 10 kg | **No estándar**. El 13 coincide con una referencia comercial; el 5 y el 9 no tienen respaldo localizado |
| Truncado a 10 kg | **No estándar**. Es una decisión de código, no clínica |
| 4,5 mg por pulverización | **Suposición**. El volumen de 0,15 ml no se justifica |
| «2 o 3 tomas» | **Genérico**, no calculado |
| Bloqueo del embarazo | **Correcto como mensaje**, pero solo en cliente |

En resumen: **no se los inventa del todo, pero tampoco los justifica**. Toma convenciones
de la industria (gotas/ml, concentraciones) y una referencia comercial (1,3 mg/kg), y
construye una escala propia. La ausencia de fuentes y de mg en la interfaz impide que el
usuario audite el resultado.

---

## 6. Referencias consultadas

- FDA, *EPIDIOLEX (cannabidiol) oral solution — Full Prescribing Information*.
  <https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/210365s024s029s030lbl.pdf>
- Daily CBD (ES), *Calculadora de dosis de CBD*.
  <https://dailycbd.com/es/dosis-cbd/>
- Leafreport, *CBD Oil Dosage Calculator*.
  <https://www.leafreport.com/tools/cbd-dosage-calculator>
- Healthline, *CBD Dosage: Figuring Out How Much to Take*.
  <https://www.healthline.com/health/cbd-dosage>
- Medical News Today, *CBD dosage: Research and Safety*.
  <https://www.medicalnewstoday.com/articles/cbd-dosage>
- Cibdol, *Calculadora de concentración y dosis* (cita el límite de 10 mg/día de la FSA).
  <https://www.cibdol.com/es/tools/calculadora-de-concentracion-y-dosis>
- cbd360, *CBD Öl Dosierung* (rango veterinario 0,1-0,5 mg/kg).
  <https://cbd360.de/cbd-oel-dosierung/>
- Dr. Fossum, *CBD Oil Dosage Calculator for Dogs & Cats* (cita Health Canada y Cornell).
  <https://drfossums.com/cbd-oil-dosage-calculator-for-pets/>
- Frontiers in Veterinary Science, *Pharmacokinetics, efficacy, and safety of cannabidiol
  in dogs* (2023).
  <https://www.frontiersin.org/journals/veterinary-science/articles/10.3389/fvets.2023.1204526/full>

> Nota: las referencias comerciales se incluyen solo como comparación de magnitudes. No
> son fuentes regulatorias ni sustituyen a la ficha de un medicamento autorizado.
