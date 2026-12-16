"""Convierte los cuadros RGBA del molar (Dental Motion Studio) en una secuencia WebP ligada al scroll."""
import json, pathlib
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import numpy as np
SRC = pathlib.Path.home() / "Desktop/CLAUDE VIDEOS/dental-studio/cache/3d"
WEB = pathlib.Path(__file__).resolve().parents[1]
OUT = WEB / "public/media/molar"; OUT.mkdir(parents=True, exist_ok=True)
W, H, Y0, Y1 = 540, 960, 60, 900
cuadros = [("presentacion", i) for i in range(1, 76, 3)] + [("corte", i) for i in range(1, 211, 3)]
def suavizar(im, i, plano="corte"):
    """En el render original la mitad del molar sale del encuadre; aquí se desvanece antes del borde para que no se vea cortada."""
    sube = lambda x: max(0., min(1., x)) ** 2 * (3 - 2 * max(0., min(1., x)))
    ancho = .03 + (.34 * sube((i - 30) / 16) * (1 - sube((i - 78) / 16)) if plano == "corte" else 0)
    w = im.width; x = (np.arange(w) + .5) / w
    r = np.clip((1 - x) / ancho, 0, 1); l = np.clip(x / .03, 0, 1)
    m = (r * r * (3 - 2 * r)) * (l * l * (3 - 2 * l))
    a = np.array(im); a[..., 3] = (a[..., 3] * m).astype("uint8"); return Image.fromarray(a)
def hacer(a):
    n, (plano, i) = a
    im = Image.open(SRC / f"molar-{plano}-vertical-final/f_{i:04d}.png").convert("RGBA").resize((W, H), Image.LANCZOS).crop((0, Y0, W, Y1))
    im = suavizar(im, i, plano)
    f = OUT / f"{n:03d}.webp"; im.save(f, quality=72, alpha_quality=80, method=6); return f.stat().st_size
with ThreadPoolExecutor(6) as ex: t = sum(ex.map(hacer, enumerate(cuadros)))
a = json.load(open(SRC / "molar-corte-vertical-final/anclas.json"))["anclas"]
ini = sum(1 for p, _ in cuadros if p == "presentacion")
anclas = {k: [[round(v[i-1][0], 4), round((v[i-1][1]*H-Y0)/(Y1-Y0), 4)] for p, i in cuadros if p == "corte"] for k, v in a.items()}
(WEB / "src/config/molar.json").parent.mkdir(exist_ok=True)
(WEB / "src/config/molar.json").write_text(json.dumps({"total": len(cuadros), "inicioCorte": ini, "ancho": W, "alto": Y1-Y0, "anclas": anclas}), "utf8")
print(len(cuadros), "cuadros", t//1024, "KB")
