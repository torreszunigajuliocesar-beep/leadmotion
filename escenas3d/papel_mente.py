"""Capas de papel se abren y dentro crece un jardín. Para psicología y bienestar; sin afirmaciones clínicas."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
from papel import *
s = inicia([(0, -90, 2, 20, (0, 0, 1.1)), (4, -96, 5, 18.5, (0, 0, 1.05)), (8, -84, 4, 17.6, (0, 0, 1.0)), (10.5, -90, 2, 17.6, (0, 0, 1.0)), (12, -90, 2, 17.6, (0, 0, 1.0))], "#F4E4D0", .75, 3.6, (-4, -11, 8))
T = []; an = math.radians
perfil = suave([(-.5, -9), (-.52, -3.4), (-.62, -1.9), (-.95, -1.15), (-1.55, -.3), (-1.78, .7), (-1.45, 1.75), (-.6, 2.4), (.35, 2.45), (1.15, 2.05), (1.52, 1.35), (1.55, .72), (1.5, .45), (1.68, .1), (2.02, -.38), (1.93, -.55), (1.6, -.62), (1.62, -.78), (1.78, -.93), (1.64, -1.06), (1.74, -1.22), (1.55, -1.4), (1.62, -1.68), (1.36, -1.98), (.8, -1.95), (.48, -2.15), (.46, -3.4), (.45, -9)], 5)
cx, cy = -.05, .3; perfil = [(x*1.32, y*1.32 - .1) for x, y in perfil]
def esc(L, k): return [(cx + (x-cx)*k, cy + (y-cy)*k) for x, y in L]
def aro(k): return suave([(cx + 1.98*k*(1 + 0.02*math.sin(5*a + 9*k))*math.cos(a), .95 + 2.0*k*(1 + 0.02*math.cos(4*a + 7*k))*math.sin(a)) for a in np.linspace(0, 2*math.pi, 22, False)], 4)
corte([rect(30, 30), perfil], "#F6E7D3", (0, 0, 0), g=.07)
for i in range(3): L = esc(perfil, 1.12 + .13*i); corte([rect(30, 30), L], ("#F2DCC2", "#EDD0B0", "#E8C39D")[i], (0, -.16*(i+1), 0), g=.05)
col = ("#D8573C", "#C2417A", "#7D3C98", "#3F3D9E", "#1E4F8C"); dir_ = (1, -1, 1, -1, 1)
corte(perfil, "#E98A4B", (0, .3, 0), g=.05).name = "x"; bpy.data.objects.remove(bpy.data.objects["x"])
corte([rect(16, 26), aro(1.0)], "#E98A4B", (0, .3, 0), g=.06)
for i, k in enumerate((.92, .85, .78, .72)): corte([rect(16, 26), aro(k)], col[i], (0, .62 + .32*i, 0), g=.06)
for i, k in enumerate((1.06, .98, .9, .83, .77)):  # tapas que se deslizan
    y = .42 + .32*i; o = corte(aro(k), col[i] if i else "#E98A4B", (0, y - .02, 0), g=.05); t = 1.35 + .42*i; d = dir_[i]
    mueve(o, t, t + .55, (0, y - .02, 0), (d*4.6, y - .02, .5), lambda q: q*q*(2.2 - 1.2*q)); gira(o, t, t + .55, 0, an(26*d)); oculta(o, t + .6); suena(t, "hoja", -.4*d); T.append(o)
    esp = [(math.cos(a)*a*.115*k + cx, math.sin(a)*a*.115*k + .95) for a in np.linspace(1, 14, 70)]; q = corte(esp + [(x*.93 + .0, .95 + (y-.95)*.93) for x, y in reversed(esp)], canto(col[i]), (0, 0, .045), (0, 0, 0), .02, o, 0) if i == 0 else None
    if q: oculta(q, t + .6)
# jardín
luz("dentro", "AREA", (-.2, 2.0, 3.0), 260, (1, .95, .86), 2.2, (0, 4.3, .4)); luz("dentro2", "POINT", (0, 1.75, 1.0), 45, (1, .93, .85), .5)
corte(rect(12, 12), "#9ED8E8", (0, 4.6, 0), g=.05); so = corte(circ(.72), "#FFC83D", (.75, 4.3, 1.75)); anima(so, "location", 3.3, 4.4, (.75, 4.3, -.6), (.75, 4.3, 1.8), rebote); T.append(so)
ry = corte([p for i in range(28) for p in [((1.05 if i % 2 else .82)*math.cos(i*math.pi/14), (1.05 if i % 2 else .82)*math.sin(i*math.pi/14))]], "#FFDD7A", (.75, 4.36, 1.8)); pop(ry, 4.3, giro=1); gira(ry, 5, 10.8, 0, 1.2, 1, lambda q: q)
for i, (h, c, y, z) in enumerate(((1.0, "#8FCB7A", 3.7, -.35), (.9, "#4FA56B", 3.1, -.75), (.8, "#2A7A5A", 2.5, -1.1))): o = corte(cerro(11, h, 4 + i, -6), c, g=.05); mueve(o, 3.35 + .15*i, 4.0 + .15*i, (.6*i, y, z - 3), (.6*i, y, z), rebote); suena(3.4 + .15*i, "hoja", .3*(i-1))
fl = ((-1.15, 2.2, 1.7, "#EF5B3C"), (-.45, 2.05, 2.35, "#F7F3EA"), (.3, 2.15, 1.55, "#E86AA6"), (.95, 2.0, 2.05, "#FFC83D"), (1.45, 2.3, 1.3, "#EF5B3C"), (-1.55, 1.95, 1.2, "#E86AA6"))
for i, (x, y, h, c) in enumerate(fl):
    b = vacio((x*.86, y, -1.15)); t = 4.2 + .22*i; ta = corte([(-.045, 0), (.045, 0), (.03, h), (-.03, h)], "#1E5E45", padre=b); anima(ta, "scale", t, t + .5, (1, .001, 1), (1, 1, 1), sal); suena(t, "dobla", x/3)
    for q, sg in enumerate((-1, 1)): o = corte(hoja_(.55, .15), "#4FA56B", (0, -.02, h*(.3 + .18*q)), (math.pi/2, sg*an(55), 0), .02, b); pop(o, t + .3 + .08*q, son=None)
    for q in range(8): o = corte(hoja_(.42, .14), c, (0, -.05 - .008*(q % 2), h), (math.pi/2, q*math.pi/4, 0), .02, b); pop(o, t + .42 + .03*q, son="pop" if q == 0 else None); T.append(o)
    o = corte(circ(.15), "#FFC83D" if c != "#FFC83D" else "#9A6236", (0, -.1, h), g=.03, padre=b); pop(o, t + .6, son=None)
    for q in range(6): gira(b, t + .9 + q, t + 1.9 + q, an(3*(-1)**(q+i)), an(-3*(-1)**(q+i)))
def mariposa(x0, ruta, t, c):
    m = vacio(ruta[0]); al = []
    for sg in (-1, 1):
        e = vacio((0, 0, 0), m)
        for L in (suave([(0, 0), (.42*sg, .4), (.56*sg, .14), (.3*sg, -.05)]), suave([(0, 0), (.34*sg, -.06), (.36*sg, -.34), (.1*sg, -.3)])): o = corte(L, c, padre=e, g=.02); aparece(o, t); oculta(o, 11)
        for q in range(int((10.9 - t) * 5)): gira(e, t + q*.2, t + q*.2 + .13, an(12*sg if q % 2 else 62*sg), an(62*sg if q % 2 else 12*sg), 2, lambda v: v)
    o = corte(circ(.05, ry=.26), NEGRO, (0, -.03, 0), padre=m); aparece(o, t); n = len(ruta) - 1; d = (10.6 - t) / n; suena(t, "aire")
    for q in range(n): mueve(m, t + d*q, t + d*(q+1), ruta[q], ruta[q+1], lambda v: v*v*(3-2*v))
mariposa(0, [(-.3, 2.6, -.6), (.4, 1.2, .9), (-.5, -.4, 1.7), (-1.9, -1.4, 2.7), (-2.5, -1.8, 1.2)], 6.0, "#EF5B3C"); mariposa(0, [(.9, 2.4, -.4), (.1, 1.4, 1.3), (1.2, -.5, .6), (2.6, -1.4, 1.4), (2.3, -1.8, -1.6)], 6.5, "#3A4A8C"); mariposa(0, [(0, 2.5, -.5), (-.7, .8, .2), (.3, -.7, -.3), (-1.6, -1.6, -1.9), (-2.3, -1.9, -2.6)], 7.0, "#FFC83D")
titulo(["¿Qué hay", "ahí dentro?"], .5, 3.1); titulo(["Más de lo", "que se ve."], 5.4, 10.35, "#7D3C98", BLANCO)
termina(s, "papel_mente", T)
