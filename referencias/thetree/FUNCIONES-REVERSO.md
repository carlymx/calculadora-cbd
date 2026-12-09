# Funciones deducidas por ingeniería inversa

**Calculadora:** The Tree CBD · <https://thetreecbd.com/es/calculadora-dosis-cbd>
**Fecha:** 2026-12-03
**Método:** sondeo del endpoint + ajuste por fuerza bruta + validación 1000/1000.

Este documento es la **especificación formal** de las funciones reconstruidas. Hasta
ahora el pseudocódigo estaba en `ANALISIS.md` §4 y la implementación en
`calculadora-replica.html`; aquí se consolidan firma, dominio, salida y referencia en
JS/PHP/Python.

---

## 1. Inventario de funciones

| Función | Firma | Dominio | Salida | Origen |
|---|---|---|---|---|
| `bloques` | `(peso) → int` | 0–1000 kg | bloque de 10 kg inferior | **Deducida** (bordes 9/10/11, 19/20/21…) |
| `mgDia` | `(peso, nivel) → number` | nivel ∈ {leve, medio, grave} | mg de CBD/día | **Deducida** (5/9/13 por bloque) |
| `gotas` | `(peso, nivel) → {5,10,20}` | ídem | gotas/día por concentración | **Deducida** (floor) |
| `dosisHumana` | `(peso, nivel) → {mg,5,10,20}` | ídem | objeto completo | Composición |
| `esAnimal` | `(genero) → bool` | genero ∈ {masculino, femenino, nr, animal} | `genero === 'animal'` | **Observada** |
| `dosisAnimal` | `(peso, nivel) → {mg, sprays}` | ídem | pulverizaciones/día al 3 % | **Deducida** (mínimo 1) |
| `debeBloquearEmbarazo` | `(genero, mujer) → bool` | mujer ∈ {si,no} | solo cliente | **Observada** (servidor la ignora) |
| `validarPeso` | `(peso) → bool` | 0–1000 | válido / no válido | **Observada** (`min=0`, `max=1000`) |
| `resultadoServidor` | `POST(peso,nivel,genero,mujer) → HTML` | ídem | tabla de gotas o sprays | **Observada** (endpoint) |

> «Deducida» = inferida del comportamiento y validada contra el servidor.
> «Observada» = leída directamente del HTML/JS o comprobada con un POST.

---

## 2. Núcleo matemático

### 2.1 Constantes

```text
NIVEL = { leve: 0, medio: 1, grave: 2 }
MG_POR_BLOQUE(nivel) = 5 + 4 × NIVEL[nivel]      // 5, 9, 13 mg por cada 10 kg
MG_POR_GOTA = { 5: 2.5, 10: 5, 20: 10 }          // 20 gotas/ml
MG_POR_PULVERIZACION_3 = 4.5                     // 3 % = 30 mg/ml × 0,15 ml
```

Las constantes 2,5/5/10 mg por gota se derivan de la convención **20 gotas/ml** y de
5/10/20 % (50/100/200 mg/ml). El servidor solo devuelve gotas; los mg son la magnitud
subyacente inferida. La constante 4,5 mg/pulverización es la que mejor ajusta los datos
de mascotas; no es observable directamente.

### 2.2 Funciones

```text
bloques(peso)        = floor(peso / 10)
mgDia(peso, nivel)   = bloques(peso) × (5 + 4 × NIVEL[nivel])

gotas(peso, nivel)   = {
  5%  : floor(mgDia / 2,5),
  10% : floor(mgDia / 5),
  20% : floor(mgDia / 10)
}

pulverizaciones(peso, nivel) =
  si peso ≤ 0 → 0
  si no       → max(1, floor(mgDia / 4,5))
```

### 2.3 Propiedades

- **Truncado en dos sitios:** el peso se trunca a la decena inferior (`floor(peso/10)`) y
  las gotas se truncan hacia abajo (`floor`). Nunca redondea al alza.
- **Progresión +4:** 5, 9, 13 mg por bloque. Es una serie aritmética, no una tabla
  clínica.
- **Lineal por bloques:** dentro de un bloque de 10 kg la dosis es constante. 19 kg usa
  la dosis de 10 kg; 11 kg también.
- **Sin tope:** 1000 kg → 200 gotas al 5 % (verificado).
- **Mínimo solo en mascotas:** 5 kg de mascota → 1 pulverización; 5 kg de persona → 0 gotas.

---

## 3. Implementaciones de referencia

### 3.1 JavaScript (la que ejecuta la réplica)

```js
var INDICE = { leve: 0, medio: 1, grave: 2 };
var PESO_GOTA_MG = { 5: 2.5, 10: 5, 20: 10 };
var MG_POR_PULVERIZACION_3 = 4.5;

function bloques(peso) {
  return Math.floor(peso / 10);
}

function dosisHumana(peso, nivel) {
  var mg = bloques(peso) * (5 + 4 * INDICE[nivel]);
  return {
    mg: mg,
    5:  Math.floor(mg / PESO_GOTA_MG[5]),
    10: Math.floor(mg / PESO_GOTA_MG[10]),
    20: Math.floor(mg / PESO_GOTA_MG[20])
  };
}

function dosisAnimal(peso, nivel) {
  var mg = bloques(peso) * (5 + 4 * INDICE[nivel]);
  return {
    mg: mg,
    sprays: peso > 0 ? Math.max(1, Math.floor(mg / MG_POR_PULVERIZACION_3)) : 0
  };
}
```

Estas son literalmente las funciones de `calculadora-replica.html`
(`window.CalculadoraTheTree`).

### 3.2 PHP (equivalente al servidor inferido)

```php
function bloques(float $peso): int {
    return (int) floor($peso / 10);
}

function mgDia(float $peso, string $nivel): float {
    $idx = ['leve' => 0, 'medio' => 1, 'grave' => 2][$nivel] ?? 0;
    return bloques($peso) * (5 + 4 * $idx);
}

function gotas(float $peso, string $nivel): array {
    $mg = mgDia($peso, $nivel);
    return [
        5  => (int) floor($mg / 2.5),
        10 => (int) floor($mg / 5),
        20 => (int) floor($mg / 10),
    ];
}

function pulverizaciones(float $peso, string $nivel): int {
    if ($peso <= 0) return 0;
    return max(1, (int) floor(mgDia($peso, $nivel) / 4.5));
}
```

### 3.3 Python

```python
import math

IDX = {"leve": 0, "medio": 1, "grave": 2}

def bloques(peso: float) -> int:
    return math.floor(peso / 10)

def mg_dia(peso: float, nivel: str) -> float:
    return bloques(peso) * (5 + 4 * IDX[nivel])

def gotas(peso: float, nivel: str) -> dict[int, int]:
    mg = mg_dia(peso, nivel)
    return {5: math.floor(mg / 2.5),
            10: math.floor(mg / 5),
            20: math.floor(mg / 10)}
```

---

## 4. Funciones de la interfaz (cliente)

No calculan la dosis, pero forman parte del comportamiento deducido:

| Función | Comportamiento |
|---|---|
| `siguiente(paso)` | Avanza de nivel → género → (embarazo) → peso |
| `mostrarEmbarazo(genero)` | Solo si `genero === 'femenino'` |
| `debeBloquearEmbarazo(genero, mujer)` | `genero === 'femenino' && mujer === 'si'` |
| `bloquear()` | Deshabilita «Seguir» y muestra el texto de `#form-field-errormujer` |
| `enviar()` | `#btEnviarCalculadora` dispara el submit real de Elementor |
| `pintarResultado(html)` | Inyecta `data[1].resultat` en el contenedor del formulario |
| `copiarEmail()` | Copia peso, género y nivel al formulario de email |

**Importante:** `debeBloquearEmbarazo` es **solo de interfaz**. El servidor no recibe ni
evalúa `mujer`; un POST directo con `mujer=si` devuelve la dosis normal (verificado).

### 4.1 Contrato del endpoint

```http
POST https://thetreecbd.com/wp-admin/admin-ajax.php
Content-Type: application/x-www-form-urlencoded

action=elementor_pro_forms_send_form
post_id=77380
form_id=6f27ddf
form_fields[peso]=<número>
form_fields[nivel]=<leve|medio|grave>
form_fields[genero]=<masculino|femenino|nr|animal>
form_fields[mujer]=<si|no>
```

Respuesta:

```json
{"success":true,"data":{"data":{"1":{
  "peso":70,"nivel":"leve","genero":"masculino",
  "resultat":"<h2>Tu dosis recomendada</h2>…<th>5%</th><td>14</td>…"
}}}}
```

`resultat` es HTML ya renderizado. La función de servidor que lo produce no es pública;
lo que se documenta aquí es su **función de entrada-salida**, no su código PHP.

---

## 5. Cómo se dedujo (fuerza bruta)

1. **Sondeo**: 160 respuestas iniciales + 500 de la validación, con pesos de 0 a 1000,
   decimales, 3 niveles, 4 géneros y embarazo.
2. **Aislamiento de variables**:
   - hombre = mujer = nr → el género no influye.
   - `mujer=si` por POST → mismo resultado → solo cliente.
   - `animal` → cambia la presentación (3 %, pulverizaciones).
3. **Detección de bandas**: 15 kg daba lo mismo que 10, 25 lo mismo que 20, 199 lo mismo
   que 190. Se probó 9/10/11, 19/20/21, 99/100/101, etc.
4. **Ajuste de constantes**: para cada nivel, `gotas5 / bloques` daba 2, 3,6 y 5,2.
   Multiplicando por 2,5 mg/gota → **5, 9 y 13 mg por bloque**.
5. **Verificación**: modelo contra 141 muestras → 141/141. Después 500 nuevas contra el
   servidor → 500/500. Total 1000/1000 (`VALIDACION-1000.md`).
6. **Casos de borde**: 0 kg → 0; decimales truncados (70,9 → 70); 500 kg → 100 gotas;
   1000 kg → 200 gotas; mascota <10 kg → mínimo 1.

---

## 6. Qué NO se ha podido deducir

| Elemento | Estado |
|---|---|
| Código PHP exacto del servidor | No público; se deduce por E/S |
| Si el redondeo es `floor` o `intdiv` | Equivalentes en el dominio probado |
| Volumen real de la pulverización | No observable; 4,5 mg es la constante que ajusta |
| Si el servidor guarda los envíos | No comprobado |
| Comportamiento en otros idiomas/países | Solo se probó `es` |
| Pesos negativos o >1000 | Fuera del formulario; no probado |

---

## 7. Reproducir

```bash
# 1) Generar los 1000 casos
python3 reverse/generar_casos_1000.py

# 2) Sondear las 500 reales (14 hilos; ~15-30 min)
python3 reverse/probe_1000.py

# 3) Evaluar la réplica y regenerar el informe
npm install jsdom          # una vez
node reverse/evaluar_1000.js
```
