"""Genera los iconos de la app (PNG) en docs/icons. Solo hace falta ejecutarlo si se cambia el diseño.
Requiere: pip install pillow"""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "docs" / "icons"
OUT.mkdir(parents=True, exist_ok=True)
NAVY, WHITE = (17, 34, 49), (255, 255, 255)
DOTS = [(42, 138, 74), (217, 115, 13), (42, 111, 219)]  # urbano, interurbano, tren


def draw(size: int, margin: float, rounded: bool) -> Image.Image:
    S = 1024
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, S, S), radius=int(S * 0.22) if rounded else 0, fill=NAVY)
    m = int(S * margin)
    # autobús (vista frontal)
    x0, y0, x1, y1 = m + 150, m + 120, S - m - 150, S - m - 210
    d.rounded_rectangle((x0, y0, x1, y1), radius=70, fill=WHITE)
    d.rounded_rectangle((x0 + 50, y0 + 60, x1 - 50, y0 + 290), radius=36, fill=NAVY)       # parabrisas
    d.ellipse((x0 + 60, y1 - 150, x0 + 150, y1 - 60), fill=NAVY)                              # faros
    d.ellipse((x1 - 150, y1 - 150, x1 - 60, y1 - 60), fill=NAVY)
    d.rectangle((x0 + 70, y1, x0 + 170, y1 + 55), fill=WHITE)                                # ruedas
    d.rectangle((x1 - 170, y1, x1 - 70, y1 + 55), fill=WHITE)
    cx, r = S // 2, 36
    for i, c in enumerate(DOTS):                                                              # 3 transportes
        x = cx + (i - 1) * 110
        d.ellipse((x - r, S - m - 140 - r, x + r, S - m - 140 + r), fill=c)
    return im.resize((size, size), Image.LANCZOS)


draw(192, 0.06, True).save(OUT / "icon-192.png")
draw(512, 0.06, True).save(OUT / "icon-512.png")
draw(512, 0.16, False).save(OUT / "icon-maskable-512.png")   # sin esquinas: el sistema recorta
draw(180, 0.06, False).save(OUT / "apple-touch-icon.png")    # iOS aplica sus propias esquinas
print("Iconos generados en", OUT)
