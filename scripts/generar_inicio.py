"""Genera las pantallas de arranque de iPhone (apple-touch-startup-image) y las enlaza en docs/index.html.

El iPhone enseña una de estas imágenes mientras carga la app instalada. Son de un solo color (el del fondo de la app,
claro u oscuro) para que el paso a la animación de inicio no se note. Una por tamaño de pantalla y por tema.
Solo biblioteca estándar. Uso:  python scripts/generar_inicio.py
Si salen iPhone nuevos, añade su tamaño a PANTALLAS y vuelve a ejecutarlo.
"""
import os
import re
import struct
import zlib

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
CARPETA = os.path.join(RAIZ, "docs", "inicio")
INDEX = os.path.join(RAIZ, "docs", "index.html")

COLORES = {"claro": (0xF2, 0xF8, 0xF3), "oscuro": (0x09, 0x17, 0x23)}  # deben coincidir con --bg de styles.css

# (ancho, alto, proporción, modelos): tamaño en puntos CSS, en vertical
PANTALLAS = [
    (440, 956, 3, "17 Pro Max, 16 Pro Max"),
    (420, 912, 3, "Air"),
    (402, 874, 3, "17 Pro, 17, 16 Pro"),
    (430, 932, 3, "16 Plus, 15 Plus, 15 Pro Max, 14 Pro Max"),
    (393, 852, 3, "16, 15, 15 Pro, 14 Pro"),
    (390, 844, 3, "14, 13, 13 Pro, 12, 12 Pro"),
    (428, 926, 3, "14 Plus, 13 Pro Max, 12 Pro Max"),
    (375, 812, 3, "13 mini, 12 mini, 11 Pro, XS, X"),
    (414, 896, 3, "11 Pro Max, XS Max"),
    (414, 896, 2, "11, XR"),
    (414, 736, 3, "8 Plus, 7 Plus, 6s Plus"),
    (375, 667, 2, "SE (2 y 3), 8, 7, 6s"),
    (320, 568, 2, "SE (1), 5s"),
]


def png_un_color(ancho, alto, rgb):
    """PNG con paleta de un solo color: pesa muy poco aunque sea enorme."""
    def trozo(tipo, datos):
        cuerpo = tipo + datos
        return struct.pack(">I", len(datos)) + cuerpo + struct.pack(">I", zlib.crc32(cuerpo) & 0xFFFFFFFF)
    fila = b"\x00" + b"\x00" * ancho  # filtro 0 + índices de paleta 0
    datos = zlib.compress(fila * alto, 9)
    return (b"\x89PNG\r\n\x1a\n"
            + trozo(b"IHDR", struct.pack(">IIBBBBB", ancho, alto, 8, 3, 0, 0, 0))
            + trozo(b"PLTE", bytes(rgb))
            + trozo(b"IDAT", datos)
            + trozo(b"IEND", b""))


def main():
    os.makedirs(CARPETA, exist_ok=True)
    for f in os.listdir(CARPETA):
        if f.endswith(".png"):
            os.remove(os.path.join(CARPETA, f))
    enlaces = []
    for w, h, r, modelos in PANTALLAS:
        for tema, rgb in COLORES.items():
            nombre = f"arranque-{w * r}x{h * r}-{tema}.png"
            with open(os.path.join(CARPETA, nombre), "wb") as out:
                out.write(png_un_color(w * r, h * r, rgb))
            media = (f"(device-width: {w}px) and (device-height: {h}px) and (-webkit-device-pixel-ratio: {r})"
                     f" and (orientation: portrait) and (prefers-color-scheme: {'dark' if tema == 'oscuro' else 'light'})")
            enlaces.append(f'  <link rel="apple-touch-startup-image" href="inicio/{nombre}" media="{media}">')
    bloque = ("  <!-- arranque:inicio (lo genera scripts/generar_inicio.py) -->\n" + "\n".join(enlaces)
              + "\n  <!-- arranque:fin -->")
    html = open(INDEX, encoding="utf-8").read()
    if "<!-- arranque:inicio" in html:
        html = re.sub(r"  <!-- arranque:inicio.*?<!-- arranque:fin -->", lambda m: bloque, html, flags=re.S)
    else:
        marca = '  <link rel="stylesheet" href="styles.css">'
        assert marca in html
        html = html.replace(marca, bloque + "\n" + marca, 1)
    open(INDEX, "w", encoding="utf-8").write(html)
    print(f"{len(PANTALLAS) * 2} imágenes en docs/inicio/ y enlaces escritos en docs/index.html")


main()
