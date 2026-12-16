"""Genera los SVG de marca de LeadMotion a partir de Sora (SIL OFL 1.1) con piezas propias."""
import pathlib
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
AQUI = pathlib.Path(__file__).resolve().parent
WEB = AQUI.parent / "website"
LIMA, BLANCO, NEGRO = "#C6FF00", "#FFFFFF", "#080808"
f = TTFont(WEB / "node_modules/@fontsource-variable/sora/files/sora-latin-wght-normal.woff2")
f = instantiateVariableFont(f, {"wght": 700}); f.flavor = None
gs, cm, upm = f.getGlyphSet(), f.getBestCmap(), f["head"].unitsPerEm

def redondo(pts, r):
    """Polígono con esquinas redondeadas."""
    import math
    out, n = [], len(pts)
    for i in range(n):
        p, a, b = pts[i], pts[i-1], pts[(i+1) % n]
        def hacia(q):
            d = math.dist(p, q); k = min(r/d, .5); return (p[0]+(q[0]-p[0])*k, p[1]+(q[1]-p[1])*k)
        s, e = hacia(a), hacia(b)
        out.append(f"{'M' if i == 0 else 'L'}{s[0]:.1f} {s[1]:.1f}Q{p[0]:.1f} {p[1]:.1f} {e[0]:.1f} {e[1]:.1f}")
    return "".join(out) + "Z"

E, track = 100/upm, -3.2
x, letras, disco, play = 0, "", "", ""
for i, ch in enumerate("LeadMotion"):
    g = cm[ord(ch)]
    pen = SVGPathPen(gs, ntos=lambda v: f"{v:.1f}".rstrip("0").rstrip("."))
    gs[g].draw(TransformPen(pen, (E, 0, 0, -E, x, 100)))
    d = pen.getCommands()
    if i == 5:  # primera «o»: contraforma sólida con triángulo de reproducción
        b = BoundsPen(gs); gs[g].draw(b); x0, y0, x1, y1 = b.bounds
        cx, cy, R = x+E*(x0+x1)/2, 100-E*(y0+y1)/2, E*(x1-x0)/2
        partes = ["M"+s for s in d.split("M") if s]
        d = max(partes, key=lambda s: len(s) if s is partes[0] else 0)
        t = R*.52
        disco, d = d, ""
        play = redondo([(cx-t*.72, cy-t), (cx+t*1.06, cy), (cx-t*.72, cy+t)], 2.2)
    letras += d; x += f["hmtx"][g][0]*E + track
W = x - track
def svg(vb, cuerpo, t): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="{t}"><title>{t}</title>{cuerpo}</svg>\n'
VB = f"0 22 {W:.0f} 82"
(AQUI/"logotipo.svg").write_text(svg(VB, f'<path fill="{BLANCO}" d="{letras}"/><path fill="{LIMA}" d="{disco}"/><path fill="{NEGRO}" d="{play}"/>', "LeadMotion"), "utf8")
(AQUI/"logotipo-negro.svg").write_text(svg(VB, f'<path fill="{NEGRO}" d="{letras}{disco}"/><path fill="{LIMA}" d="{play}"/>', "LeadMotion"), "utf8")
# Isotipo: la L cuyo pie es el triángulo de reproducción
asta = redondo([(12, 10), (36, 10), (36, 64), (52, 64), (52, 88), (12, 88)], 3)
pie = redondo([(58, 53), (94, 76), (58, 99)], 4)
def iso(a, p): return f'<path fill="{a}" d="{asta}"/><path fill="{p}" d="{pie}"/>'
(AQUI/"isotipo.svg").write_text(svg("0 0 100 100", iso(BLANCO, LIMA), "LeadMotion"), "utf8")
(AQUI/"isotipo-negro.svg").write_text(svg("0 0 100 100", iso(NEGRO, NEGRO), "LeadMotion"), "utf8")
app = f'<rect width="100" height="100" rx="22" fill="{NEGRO}"/><g transform="translate(15 13) scale(.68)">{iso(BLANCO, LIMA)}</g>'
(AQUI/"icono-app.svg").write_text(svg("0 0 100 100", app, "LeadMotion"), "utf8")
(WEB/"public/favicon.svg").write_text(svg("0 0 100 100", app, "LeadMotion"), "utf8")
(WEB/"src/ui").mkdir(parents=True, exist_ok=True)
(WEB/"src/ui/Logo.tsx").write_text(f'''// Generado por branding/generar_logo.py: no editar a mano.
export function Logotipo({{ className }}: {{ className?: string }}) {{
  return (
    <svg viewBox="{VB}" className={{className}} role="img" aria-label="LeadMotion">
      <path fill="currentColor" d="{letras}" />
      <path fill="#C6FF00" d="{disco}" />
      <path fill="#080808" d="{play}" />
    </svg>
  )
}}
export function Isotipo({{ className }}: {{ className?: string }}) {{
  return (
    <svg viewBox="0 0 100 100" className={{className}} aria-hidden="true">
      <path fill="currentColor" d="{asta}" />
      <path fill="#C6FF00" d="{pie}" />
    </svg>
  )
}}
''', "utf8")
print(VB)
