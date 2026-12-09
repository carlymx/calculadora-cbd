#!/usr/bin/env python3
"""Genera 1000 combinaciones únicas: 500 para validar contra el servidor y 500
contra el modelo ya reconstruido. Semilla fija para reproducibilidad."""
import csv
import random

random.seed(20261203)
NIVELES = ["leve", "medio", "grave"]
GENEROS = ["masculino", "femenino", "nr", "animal"]

EDGES = [0, 0.5, 1, 2, 5, 9, 9.9, 10, 10.1, 11, 14, 15, 19, 19.9, 20, 20.1, 21,
         29, 30, 31, 49, 50, 51, 69, 69.5, 70, 70.5, 70.9, 71, 99, 99.9, 100,
         101, 109, 110, 111, 149, 150, 151, 199, 199.9, 200, 201, 249, 250, 251,
         299, 300, 301, 399, 400, 401, 499, 499.9, 500, 501, 749, 750, 999, 999.9, 1000]


def peso_aleatorio():
    r = random.random()
    if r < 0.50:
        return random.randint(1, 300)
    if r < 0.70:
        return round(random.uniform(0.5, 300), 1)
    if r < 0.82:
        return random.randint(301, 1000)
    if r < 0.92:
        return round(random.uniform(300.5, 1000), 1)
    base = 10 * random.randint(1, 99)
    return max(1, min(1000, base + random.choice([-3, -2, -1, 1, 2, 3])))


def genero_aleatorio():
    r = random.random()
    if r < 0.40:
        return "masculino"
    if r < 0.62:
        return "femenino"
    if r < 0.80:
        return "nr"
    return "animal"


def mujer_para(genero):
    if genero != "femenino":
        return "no"
    return "si" if random.random() < 0.22 else "no"


def clave(c):
    return (str(c["peso"]), c["nivel"], c["genero"], c["mujer"])


def main():
    casos, vistas = [], set()

    def add(peso, nivel, genero, mujer, fuente):
        c = {"peso": peso, "nivel": nivel, "genero": genero, "mujer": mujer, "fuente": fuente}
        k = clave(c)
        if k in vistas:
            return False
        vistas.add(k)
        casos.append(c)
        return True

    # 1) Bordes forzados, rotando nivel y género para cubrirlos todos.
    for i, peso in enumerate(EDGES):
        nivel = NIVELES[i % 3]
        genero = GENEROS[(i // 3) % 4]
        add(peso, nivel, genero, mujer_para(genero), "servidor")

    # 2) Relleno aleatorio hasta 500 reales.
    while sum(1 for c in casos if c["fuente"] == "servidor") < 500:
        genero = genero_aleatorio()
        add(peso_aleatorio(), random.choice(NIVELES), genero, mujer_para(genero), "servidor")

    # 3) 500 adicionales para el modelo, sin repetir claves.
    while len(casos) < 1000:
        genero = genero_aleatorio()
        add(peso_aleatorio(), random.choice(NIVELES), genero, mujer_para(genero), "modelo")

    for i, c in enumerate(casos, 1):
        c["id"] = i

    campos = ["id", "peso", "nivel", "genero", "mujer", "fuente"]
    with open("datos/casos-1000.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=campos)
        w.writeheader()
        w.writerows(casos)

    reales = sum(1 for c in casos if c["fuente"] == "servidor")
    print(f"{len(casos)} casos únicos · {reales} servidor · {len(casos) - reales} modelo")
    print("géneros:", {g: sum(1 for c in casos if c["genero"] == g) for g in GENEROS})
    print("niveles:", {n: sum(1 for c in casos if c["nivel"] == n) for n in NIVELES})


if __name__ == "__main__":
    main()
