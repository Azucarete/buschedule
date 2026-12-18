#!/usr/bin/env python3
"""Genera docs/data/schedules.json a partir de las fuentes oficiales.

Fuentes (ver config/sources.json):
  - Tren:         GTFS de Renfe Cercanías (zip).
  - Interurbano:  tablas de horarios del portal del Consorcio de Transportes Bahía de Cádiz.
  - Urbano:       PDFs de "Horarios en vigor" de Tranvía de Cádiz a San Fernando y Carraca.

Si una fuente falla (o los datos no pasan las comprobaciones), se conservan los datos
anteriores de ese transporte y el script termina con código 1 para que se note.

Uso:  python scripts/build_data.py            (desde la raíz del proyecto)
"""
from __future__ import annotations

import csv
import hashlib
import io
import json
import re
import sys
import unicodedata
import urllib.request
import zipfile
from collections import defaultdict
from datetime import datetime, timezone
from html import unescape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG = ROOT / "config" / "sources.json"
HOLIDAYS = ROOT / "config" / "holidays.json"
OUT = ROOT / "docs" / "data" / "schedules.json"
UA = "Buschedule/1.0 (horarios familiares; uso personal)"
TIME_RE = re.compile(r"^\d{1,2}:\d{2}$")


# ----------------------------------------------------------------------------- utilidades
def fetch(url: str, timeout: int = 90) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def decode(b: bytes) -> str:
    try:
        return b.decode("utf-8-sig")
    except UnicodeDecodeError:
        return b.decode("latin-1")


def norm(s: str) -> str:
    """MAYÚSCULAS sin tildes ni signos: 'Bahía Sur' -> 'BAHIASUR'."""
    s = unicodedata.normalize("NFKD", s)
    s = "".join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"[^A-Z0-9]", "", s.upper())


def slug(s: str) -> str:
    return norm(s).lower()


def to_min(hhmm: str) -> int:
    h, m = hhmm.split(":")
    return int(h) * 60 + int(m)


def clean_text(html: str) -> str:
    return unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html))).strip()


def check(cond: bool, msg: str) -> None:
    if not cond:
        raise ValueError(msg)


# ----------------------------------------------------------------------------- TREN
def read_csv(zf: zipfile.ZipFile, name: str) -> list[dict]:
    rows = csv.DictReader(io.StringIO(decode(zf.read(name))))
    return [{(k or "").strip(): (v or "").strip() for k, v in r.items()} for r in rows]


def gtfs_min(t: str) -> int:
    h, m, _s = t.split(":")
    return int(h) * 60 + int(m)


def build_tren(cfg: dict) -> dict:
    zf = zipfile.ZipFile(io.BytesIO(fetch(cfg["gtfs_url"], timeout=180)))
    stops_all = {r["stop_id"]: r["stop_name"] for r in read_csv(zf, "stops.txt")}
    routes = {
        r["route_id"]: r
        for r in read_csv(zf, "routes.txt")
        if r["route_id"].startswith(cfg["route_id_prefix"])
        and r["route_short_name"] == cfg["route_short_name"]
    }
    check(routes, "Renfe: no se encontraron rutas de Cádiz")
    trips = {r["trip_id"]: r for r in read_csv(zf, "trips.txt") if r["route_id"] in routes}
    st: dict[str, list[dict]] = defaultdict(list)
    for r in read_csv(zf, "stop_times.txt"):
        if r["trip_id"] in trips:
            st[r["trip_id"]].append(r)
    for tid in st:
        st[tid].sort(key=lambda x: int(x["stop_sequence"]))

    # servicios: id -> fechas ISO
    services: dict[str, list[str]] = defaultdict(list)
    wd = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
    for r in read_csv(zf, "calendar.txt"):
        a = datetime.strptime(r["start_date"], "%Y%m%d").date()
        b = datetime.strptime(r["end_date"], "%Y%m%d").date()
        d = a
        while d <= b:
            if r[wd[d.weekday()]] == "1":
                services[r["service_id"]].append(d.isoformat())
            d = d.fromordinal(d.toordinal() + 1)
    if "calendar_dates.txt" in zf.namelist():
        for r in read_csv(zf, "calendar_dates.txt"):
            iso = datetime.strptime(r["date"], "%Y%m%d").date().isoformat()
            if r["exception_type"] == "1":
                services[r["service_id"]].append(iso)
            elif iso in services.get(r["service_id"], []):
                services[r["service_id"]].remove(iso)

    # por sentido (route_id): orden de paradas = unión estable
    by_route: dict[str, list[str]] = defaultdict(list)
    for tid, t in trips.items():
        if tid in st:
            by_route[t["route_id"]].append(tid)

    used_stops: set[str] = set()
    dirs = []
    for rid, tids in sorted(by_route.items()):
        order: list[str] = []
        for tid in sorted(tids, key=lambda x: -len(st[x])):
            seq = [x["stop_id"] for x in st[tid]]
            if not order:
                order = list(seq)
                continue
            prev = None
            for s in seq:
                if s in order:
                    prev = s
                    continue
                pos = order.index(prev) + 1 if prev else 0
                order.insert(pos, s)
                prev = s
        idx = {s: i for i, s in enumerate(order)}
        out_trips = []
        for tid in tids:
            a = [None] * len(order)
            d = [None] * len(order)
            for x in st[tid]:
                i = idx[x["stop_id"]]
                a[i] = gtfs_min(x["arrival_time"])
                d[i] = gtfs_min(x["departure_time"])
            if trips[tid]["service_id"] not in services:
                continue
            out_trips.append({"s": trips[tid]["service_id"], "a": a, "d": d})
        out_trips.sort(key=lambda t: next(v for v in t["d"] if v is not None))
        if not out_trips:
            continue
        used_stops.update(order)
        first = stops_all[order[0]]
        last = stops_all[order[-1]]
        dirs.append(
            {
                "id": rid.strip(),
                "label": f"{cfg['stop_names'].get(order[0], first)} → {cfg['stop_names'].get(order[-1], last)}",
                "stops": order,
                "trips": out_trips,
            }
        )

    # solo se guardan servicios usados
    used_services = {t["s"] for d in dirs for t in d["trips"]}
    services_out = {k: sorted(set(v)) for k, v in services.items() if k in used_services}
    all_dates = sorted({x for v in services_out.values() for x in v})

    ordered: list[str] = []  # paradas en orden geográfico (el de los sentidos)
    for d in dirs:
        for s in d["stops"]:
            if s not in ordered:
                ordered.append(s)
    stops_out = [{"id": s, "name": cfg["stop_names"].get(s, stops_all[s])} for s in ordered]
    for must in cfg["must_have_stops"]:
        check(must in used_stops, f"Renfe: falta la parada {must}")
    total = sum(len(d["trips"]) for d in dirs)
    check(total >= 100, f"Renfe: muy pocos trenes ({total})")
    return {
        "id": "tren",
        "name": cfg["name"],
        "subtitle": cfg["subtitle"],
        "source": "Renfe (datos abiertos)",
        "validFrom": all_dates[0],
        "validTo": all_dates[-1],
        "stops": stops_out,
        "services": services_out,
        "lines": [{"id": "C1", "name": "C1 Cádiz – Jerez", "blocks": [{"from": "2000-01-01", "dirs": dirs}]}],
    }


# ----------------------------------------------------------------------------- INTERURBANO
DAYS = {
    "L-V": ["wd"],
    "L-S": ["wd", "sat"],
    "L-D": ["wd", "sat", "sun"],
    "S": ["sat"],
    "D": ["sun"],
    "S-D-F": ["sat", "sun"],
    "D-F": ["sun"],
    "S-D": ["sat", "sun"],
}


def parse_consorcio(html: str) -> list[dict]:
    """Devuelve bloques [{from, dirs:[{label, stops:[{name,group}], trips:[...]}]}]."""
    start = html.find('id="recorrido_din"')
    end = html.find('id="itinerario"')
    check(start > 0 and end > start, "Consorcio: no se encontró la tabla de horarios")
    sec = html[start:end]
    tokens = re.finditer(
        r"<strong>\s*(Desde[^<]*?|IDA|VUELTA)\s*</strong>|(<table.*?</table>)", sec, flags=re.S
    )
    blocks: list[dict] = []
    cur = None
    label_next = None
    for m in tokens:
        if m.group(1):
            label = clean_text(m.group(1))
            if label.startswith("Desde"):
                dm = re.search(r"(\d{2})/(\d{2})/(\d{4})", label)
                check(dm, f"Consorcio: fecha no válida: {label}")
                cur = {"from": f"{dm.group(3)}-{dm.group(2)}-{dm.group(1)}", "dirs": []}
                blocks.append(cur)
            else:
                label_next = label
            continue
        check(cur is not None, "Consorcio: tabla sin fecha de inicio")
        tb = m.group(2)
        rows = re.findall(r"<tr.*?</tr>", tb, flags=re.S)
        check(len(rows) > 5, "Consorcio: tabla demasiado corta")
        # fila 1: municipios (colspan); fila 2: paradas
        groups = []
        for th in re.findall(r"<th([^>]*)>(.*?)</th>", rows[0], flags=re.S):
            attrs, inner = th
            cs = re.search(r'colspan="(\d+)"', attrs)
            name = clean_text(inner)
            if cs:
                groups += [name] * int(cs.group(1))
        stop_names = [clean_text(x) for x in re.findall(r"<th[^>]*>(.*?)</th>", rows[1], flags=re.S)]
        check(len(groups) == len(stop_names), "Consorcio: columnas y municipios no cuadran")
        stops = [{"name": n, "group": g} for n, g in zip(stop_names, groups)]
        trips = []
        last_first = None
        base = 0
        for r in rows[2:]:
            cells = [clean_text(c) for c in re.findall(r"<td[^>]*>(.*?)</td>", r, flags=re.S)]
            if len(cells) != len(stops) + 2:
                continue
            freq, obs = cells[-2], cells[-1]
            check(freq in DAYS, f"Consorcio: frecuencia desconocida '{freq}'")
            vals = cells[:-2]
            mins: list[int | None] = []
            prev = None
            off = 0
            for v in vals:
                if not TIME_RE.match(v):
                    mins.append(None)
                    continue
                x = to_min(v) + off
                if prev is not None and x < prev:
                    off += 1440
                    x += 1440
                mins.append(x)
                prev = x
            first = next((v for v in mins if v is not None), None)
            if first is None:
                continue
            # tabla ordenada por hora de salida: un salto atrás grande = pasa de medianoche
            if last_first is not None and first + base < last_first - 720:
                base += 1440
            if base:
                mins = [None if v is None else v + base for v in mins]
                first += base
            last_first = first
            trip = {"w": DAYS[freq], "t": mins}
            if obs and obs.upper() != "SERVICIO ADAPTADO A PMR":
                trip["n"] = obs
            trips.append(trip)
        check(len(trips) >= 20, f"Consorcio: muy pocos viajes ({len(trips)})")
        first_g = next(g for g in groups if g)
        last_g = [g for g in groups if g][-1]
        cur["dirs"].append(
            {
                "id": label_next or "",
                "label": f"{first_g} → {last_g}",
                "stops": stops,
                "trips": trips,
            }
        )
    check(blocks and all(len(b["dirs"]) == 2 for b in blocks), "Consorcio: faltan sentidos IDA/VUELTA")
    return blocks


def build_interurbano(cfg: dict) -> dict:
    stops_idx: dict[str, dict] = {}
    lines = []
    for ln in cfg["lines"]:
        html = decode(fetch(cfg["url"].format(linea=ln["linea"])))
        blocks = parse_consorcio(html)
        out_blocks = []
        for b in blocks:
            dirs = []
            for d in b["dirs"]:
                ids = []
                for s in d["stops"]:
                    sid = slug(f"{s['group']}|{s['name']}")
                    stops_idx.setdefault(sid, {"id": sid, "name": s["name"], "group": s["group"]})
                    ids.append(sid)
                dirs.append(
                    {"id": f"{ln['id']}-{d['id']}", "label": d["label"], "stops": ids, "trips": d["trips"]}
                )
            out_blocks.append({"from": b["from"], "dirs": dirs})
        lines.append({"id": ln["id"], "name": ln["name"], "blocks": out_blocks})
    return {
        "id": "interurbano",
        "name": cfg["name"],
        "subtitle": cfg["subtitle"],
        "source": "Consorcio de Transportes Bahía de Cádiz",
        "stops": list(stops_idx.values()),
        "lines": lines,
    }


# ----------------------------------------------------------------------------- URBANO
MONTHS = {
    "enero": 1, "febrero": 2, "marzo": 3, "abril": 4, "mayo": 5, "junio": 6, "julio": 7,
    "agosto": 8, "septiembre": 9, "setiembre": 9, "octubre": 10, "noviembre": 11, "diciembre": 12,
}


def find_urban_pdfs(cfg: dict) -> list[str]:
    html = decode(fetch(cfg["page_url"]))
    urls = []
    for m in re.finditer(r'<a[^>]+href="([^"]+\.pdf)"[^>]*>(.*?)</a>', html, flags=re.S | re.I):
        if cfg["link_text"].upper() in clean_text(m.group(2)).upper():
            urls.append(m.group(1))
    check(len(urls) >= len(cfg["lines"]), f"Urbano: solo {len(urls)} enlaces de horarios")
    return urls


def parse_urban_pdf(data: bytes, line: dict) -> dict:
    import pdfplumber

    with pdfplumber.open(io.BytesIO(data)) as pdf:
        page = pdf.pages[0]
        words = page.extract_words()
        curves = page.curves

    sal = sorted((w for w in words if w["text"] == "SALIDAS"), key=lambda w: w["x0"])
    check(len(sal) == 6, f"Urbano {line['id']}: se esperaban 6 columnas de salidas y hay {len(sal)}")
    mids = [(sal[i]["x0"] + sal[i + 1]["x0"]) / 2 for i in range(5)]
    hdr_top = min(w["top"] for w in sal)

    # nombre de cada grupo: palabras justo debajo de "SALIDAS DE"
    names = [""] * 6
    for w in words:
        if hdr_top + 8 < w["top"] < hdr_top + 45 and norm(w["text"]) not in ("DE", "SALIDAS"):
            cands = [i for i, s in enumerate(sal) if s["x0"] <= w["x0"] + 30]
            if cands:
                names[cands[-1]] += " " + w["text"]
    term_of = []
    for n in names:
        nn = norm(n)
        found = [i for i, keys in enumerate(line["match"]) if any(k in nn for k in keys)]
        check(len(found) == 1, f"Urbano {line['id']}: no se reconoce la cabecera '{n.strip()}'")
        term_of.append(found[0])

    # franjas: laborables / sábados / domingos (por orden), comprobadas con el texto
    band_words = [w for w in words if hdr_top - 70 < w["top"] < hdr_top and not TIME_RE.match(w["text"])]
    def first_x(key):
        xs = [w["x0"] for w in band_words if key in norm(w["text"])]
        return min(xs) if xs else None
    xl, xs_, xd = first_x("LABORABLES"), first_x("SABADOS"), first_x("DOMINGOS")
    check(xl is not None and xs_ is not None and xd is not None and xl < xs_,
          f"Urbano {line['id']}: cabeceras de día no reconocidas")
    day_of = ["wd", "wd", "sat", "sat", "sun", "sun"]

    # horas por grupo
    times: list[list[str]] = [[] for _ in range(6)]
    special: set[tuple[int, str]] = set()
    blues = [
        c for c in curves
        if isinstance(c.get("non_stroking_color"), (tuple, list)) and len(c["non_stroking_color"]) == 3
        and c["non_stroking_color"][2] - c["non_stroking_color"][0] > 0.3
        and c["width"] < 100 and c["height"] < 40 and c["top"] > hdr_top
    ]
    for w in words:
        if not TIME_RE.match(w["text"]) or w["top"] < hdr_top + 20 or w["top"] > 540:
            continue
        g = sum(1 for m in mids if w["x0"] > m)
        t = w["text"].zfill(5)
        times[g].append(t)
        cx, cy = (w["x0"] + w["x1"]) / 2, (w["top"] + w["bottom"]) / 2
        if any(c["x0"] - 1 <= cx <= c["x1"] + 1 and c["top"] - 1 <= cy <= c["bottom"] + 1 for c in blues):
            special.add((g, t))
    for g in range(6):
        times[g].sort()
        check(len(times[g]) >= 5, f"Urbano {line['id']}: pocas salidas en el grupo {g + 1}")

    text = " ".join(w["text"] for w in sorted(words, key=lambda w: (round(w["top"] / 4), w["x0"])))
    dm = re.search(r"desde(?:\s+el)?\s+(\d{1,2})\s+de\s+([A-Za-zñÑáéíóú]+)\s+(?:de\s+)?(\d{4})", text, flags=re.I)
    check(dm and dm.group(2).lower() in MONTHS, f"Urbano {line['id']}: no se leyó la fecha de entrada en vigor")
    valid_from = f"{dm.group(3)}-{MONTHS[dm.group(2).lower()]:02d}-{int(dm.group(1)):02d}"

    dirs = []
    for ti in (0, 1):
        merged: dict[tuple[str, bool], set[str]] = defaultdict(set)
        for g in range(6):
            if term_of[g] != ti:
                continue
            for t in times[g]:
                merged[(t, (g, t) in special)].add(day_of[g])
        trips = []
        for (t, sp), days in sorted(merged.items()):
            trip = {"w": sorted(days, key=["wd", "sat", "sun"].index), "t": [to_min(t), None]}
            if sp:
                trip["n"] = "Recorrido especial · ver PDF"
            trips.append(trip)
        o, d = line["terminals"][ti], line["terminals"][1 - ti]
        dirs.append({"id": f"{line['id']}-{ti}", "label": f"{o} → {d}", "stops": [o, d], "trips": trips})
    return {"from": valid_from, "dirs": dirs}


def build_urbano(cfg: dict) -> dict:
    urls = find_urban_pdfs(cfg)
    lines = []
    stops_idx: dict[str, dict] = {}
    for ln, url in zip(cfg["lines"], urls):
        block = parse_urban_pdf(fetch(url), ln)
        for d in block["dirs"]:
            ids = []
            for name in d["stops"]:
                sid = slug(name)
                stops_idx.setdefault(sid, {"id": sid, "name": name})
                ids.append(sid)
            d["stops"] = ids
        lines.append({"id": ln["id"], "name": ln["name"], "notice": ln.get("notice", ""), "pdf": url, "blocks": [block]})
    return {
        "id": "urbano",
        "name": cfg["name"],
        "subtitle": cfg["subtitle"],
        "source": "Tranvía de Cádiz a San Fernando y Carraca",
        "note": "En el urbano solo constan las salidas desde las cabeceras; la llegada a cada parada es aproximada.",
        "stops": list(stops_idx.values()),
        "lines": lines,
    }


# ----------------------------------------------------------------------------- principal
def main() -> int:
    cfg = json.loads(CONFIG.read_text(encoding="utf-8"))
    hol = json.loads(HOLIDAYS.read_text(encoding="utf-8"))
    holidays = hol["dates"]
    old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {"networks": []}
    old_by_id = {n["id"]: n for n in old.get("networks", [])}

    builders = [("urbano", build_urbano), ("interurbano", build_interurbano), ("tren", build_tren)]
    networks, errors = [], []
    for key, fn in builders:
        try:
            networks.append(fn(cfg[key]))
            print(f"[ok]    {key}")
        except Exception as e:  # noqa: BLE001 - queremos conservar los datos antiguos ante cualquier fallo
            errors.append(f"{key}: {type(e).__name__}: {e}")
            print(f"[ERROR] {key}: {type(e).__name__}: {e}", file=sys.stderr)
            if key in old_by_id:
                networks.append(old_by_id[key])
                print(f"        se conservan los datos anteriores de {key}")

    content = {
        "timezone": cfg["timezone"],
        "holidays": holidays,
        "holidayNames": hol.get("names", {}),
        "holidaysPending": hol.get("pendientes", ""),
        "networks": networks,
    }
    digest = hashlib.sha256(json.dumps(content, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:16]
    if old.get("digest") == digest:
        print("Sin cambios en los horarios.")
    else:
        out = {"updated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "digest": digest, **content}
        OUT.parent.mkdir(parents=True, exist_ok=True)
        OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print(f"Escrito {OUT.relative_to(ROOT)} ({OUT.stat().st_size // 1024} KB)")
    if errors:
        print("\nHubo errores:\n  " + "\n  ".join(errors), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
