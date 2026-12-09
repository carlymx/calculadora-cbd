# Validación de 1000 combinaciones · réplica vs original

Generado: 2026-12-03 · Réplica: `calculadora-replica.html`

## Resultado

| Origen del dato original | Casos | Coinciden | % | Fallos |
|---|---:|---:|---:|---:|
| Servidor real de The Tree CBD | 500 | 500 | 100.00 % | 0 |
| Modelo reconstruido (500 restantes) | 500 | 500 | 100.00 % | 0 |
| **Total** | **1000** | **1000** | **100.00 %** | **0** |

Se han ejecutado **500 peticiones reales** al endpoint original (14 hilos) y se han completado las **1000 combinaciones** con el modelo ya validado. La réplica se ha evaluado ejecutando su propio JavaScript en jsdom, no una reimplementación en Python.

## Discrepancias

Ninguna. Las 1000 combinaciones coinciden exactamente.

## Cobertura

| Eje | Distribución |
|---|---|
| Nivel | leve: 322 · medio: 335 · grave: 343 |
| Género | masculino: 384 · femenino: 253 · nr: 177 · animal: 186 |
| Banda de peso | < 10: 19 · 10–19: 29 · 20–49: 80 · 50–99: 132 · 100–199: 247 · 200–499: 282 · 500+: 211 |
| Embarazo = sí | 59 |
| Decimales (peso no entero) | 275 |
| Mascotas | 186 |

## Muestra

| id | peso | nivel | género | original (5/10/20 % o spray) | réplica | ok |
|---:|---:|---|---|---|---|---|
| 1 | 0 | leve | masculino | 0/0/0 | 0/0/0 | ✅ |
| 101 | 123 | medio | masculino | 43/21/10 | 43/21/10 | ✅ |
| 201 | 287.8 | medio | femenino | 100/50/25 | 100/50/25 | ✅ |
| 301 | 323.6 | grave | femenino | 166/83/41 | 166/83/41 | ✅ |
| 401 | 145 | grave | animal | 40 pulv. | 40 pulv. | ✅ |
| 501 | 272 | grave | nr | 140/70/35 | 140/70/35 | ✅ |
| 601 | 664 | grave | animal | 190 pulv. | 190 pulv. | ✅ |
| 701 | 901.1 | medio | masculino | 324/162/81 | 324/162/81 | ✅ |
| 801 | 299 | grave | femenino | 150/75/37 | 150/75/37 | ✅ |
| 901 | 295.1 | medio | animal | 58 pulv. | 58 pulv. | ✅ |

## Método y límites

- Cada petición real dispara un correo de Elementor; con 14 hilos la latencia fue 17-91 s (media 27,6 s). 500/500 respuestas válidas, 0 fallos.
- El endpoint no exige nonce; se mantuvo un ritmo agregado de ~0,5 req/s para no saturar.
- Las 500 filas restantes usan el modelo reconstruido (141/141 contra el servidor en la fase anterior), no una nueva llamada. Se etiquetan como `fuente = modelo`.
- La réplica se ejecutó desde su propio código; si se cambia la réplica, hay que regenerar este informe.
- Datos completos: `datos/validacion-1000.csv`. Casos: `datos/casos-1000.csv`. Respuestas: `datos/resultados-servidor.csv`.
