#!/usr/bin/env python3
"""Valida las 500 combinaciones reales contra el servidor de The Tree CBD.

- 14 hilos, reintentos y cortacircuitos si el servidor empieza a rechazar.
- Reanudable: si ya hay resultados para un id, lo salta.
- Escribe datos/resultados-servidor.csv incrementalmente.
"""
import concurrent.futures as cf
import csv
import os
import re
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request

ENDPOINT = "https://thetreecbd.com/wp-admin/admin-ajax.php"
HDRS = {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) Chrome/120",
    "X-Requested-With": "XMLHttpRequest",
    "Referer": "https://thetreecbd.com/es/calculadora-dosis-cbd",
    "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
}
ENTRADA = "datos/casos-1000.csv"
SALIDA = "datos/resultados-servidor.csv"
CAMPOS = ["id", "peso", "nivel", "genero", "mujer", "ok", "g5", "g10", "g20",
          "spray3", "latencia", "intentos", "error"]
lock = threading.Lock()
abortar = threading.Event()
fallos_seguidos = 0
MAX_FALLOS_SEGUIDOS = 18


def consulta(peso, nivel, genero, mujer):
    data = {
        "action": "elementor_pro_forms_send_form", "post_id": "77380",
        "form_id": "6f27ddf", "referer_title": "Calculadora de dosis CBD | The Tree CBD",
        "queried_id": "77380", "form_fields[peso]": str(peso),
        "form_fields[nivel]": nivel, "form_fields[genero]": genero,
        "form_fields[mujer]": mujer, "form_fields[idproducto]": "Calculadora de dosis de CBD",
        "form_fields[concentracion]": "", "form_fields[errormujer]": "x",
    }
    req = urllib.request.Request(ENDPOINT, data=urllib.parse.urlencode(data).encode(),
                                 headers=HDRS, method="POST")
    with urllib.request.urlopen(req, timeout=60) as r:
        raw = r.read().decode("utf-8", "replace")
    raw = raw.replace("\\/", "/")
    raw = re.sub(r"\\u00([0-9a-fA-F]{2})", lambda m: chr(int(m.group(1), 16)), raw)
    return raw


def extrae(raw):
    if '"resultat"' not in raw:
        return False, {}, None, raw[:120]
    pares = {int(m.group(1)): int(m.group(2))
             for m in re.finditer(r">(\d+)%</th>\s*<td[^>]*>\s*([0-9]+)\s*</td>", raw)}
    m = re.search(r">3%</th>\s*<td[^>]*>\s*([0-9]+)\s*</td>", raw)
    spray = int(m.group(1)) if m else None
    ok = bool(pares) or spray is not None
    return ok, pares, spray, "" if ok else raw[:120]


def guardar(fila):
    with lock:
        with open(SALIDA, "a", newline="") as f:
            w = csv.DictWriter(f, fieldnames=CAMPOS)
            if f.tell() == 0:
                w.writeheader()
            w.writerow(fila)
            f.flush()


def tarea(caso):
    global fallos_seguidos
    if abortar.is_set():
        return
    cid, peso, nivel, genero, mujer = caso
    t0 = time.time()
    ultimo = ""
    for intento in range(1, 4):
        if abortar.is_set():
            return
        try:
            raw = consulta(peso, nivel, genero, mujer)
            ok, pares, spray, err = extrae(raw)
            if ok:
                with lock:
                    fallos_seguidos = 0
                guardar({"id": cid, "peso": peso, "nivel": nivel, "genero": genero,
                         "mujer": mujer, "ok": 1, "g5": pares.get(5, ""),
                         "g10": pares.get(10, ""), "g20": pares.get(20, ""),
                         "spray3": spray if spray is not None else "",
                         "latencia": round(time.time() - t0, 1), "intentos": intento,
                         "error": ""})
                print(f"OK  {cid} {peso} {nivel} {genero}/{mujer} g5={pares.get(5,'-')} spray={spray}", flush=True)
                return
            ultimo = err
        except Exception as e:  # noqa: BLE001
            ultimo = repr(e)
        time.sleep(2 * intento)
    with lock:
        fallos_seguidos += 1
        if fallos_seguidos >= MAX_FALLOS_SEGUIDOS:
            abortar.set()
            print("!! Cortacircuitos: demasiados fallos seguidos", flush=True)
    guardar({"id": cid, "peso": peso, "nivel": nivel, "genero": genero, "mujer": mujer,
             "ok": 0, "g5": "", "g10": "", "g20": "", "spray3": "",
             "latencia": round(time.time() - t0, 1), "intentos": 3, "error": ultimo})
    print(f"FALLO {cid} {peso} {nivel} {genero} :: {ultimo}", flush=True)


def main():
    os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    casos = [r for r in csv.DictReader(open(ENTRADA)) if r["fuente"] == "servidor"]
    hechos = set()
    if os.path.exists(SALIDA):
        for r in csv.DictReader(open(SALIDA)):
            if r["ok"] == "1":
                hechos.add(r["id"])
    pendientes = [(r["id"], r["peso"], r["nivel"], r["genero"], r["mujer"])
                  for r in casos if r["id"] not in hechos]
    limite = int(sys.argv[1]) if len(sys.argv) > 1 else 0
    if limite:
        pendientes = pendientes[:limite]
    print(f"{len(casos)} reales · {len(hechos)} ya hechos · {len(pendientes)} pendientes", flush=True)
    with cf.ThreadPoolExecutor(max_workers=14) as ex:
        list(ex.map(tarea, pendientes))
    print("fin", flush=True)


if __name__ == "__main__":
    sys.exit(main())
