"""Del plano a la casa: el plano se dibuja, los muros suben, entran los materiales y cae la tarde."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
from comun import *
import random
DUR = 17; s = iniciar(DUR); rng = np.random.default_rng(4); random.seed(4)
LIMA = (.56, 1, 0)
# --- materiales
papel = variar(material("base", (.012, .013, .015), .75), 3, (.010, .011, .013), (.017, .018, .02), .05)
linea = material("linea", (1, 1, 1), emis=1.6); tenue = material('tenue', (.2, .23, .27), emis=.35); lineaL = material("lineaL", LIMA, emis=2.2)
estuco = variar(material("estuco", (.8, .78, .74), .8), 9, (.74, .72, .68), (.84, .82, .78), .1)
concreto = variar(material("concreto", (.4, .4, .4), .7), 2.4, (.27, .27, .265), (.45, .445, .43), .18, (1, 1, 2.5), 10, (.55, .8))
nogal = madera("nogal", (.20, .085, .032), (.40, .20, .085), 2)
deckm = madera("deck", (.26, .15, .08), (.44, .28, .16), 0, .55)
pisom = madera("piso", (.30, .19, .11), (.46, .31, .19), 1, .35)
marco = material("marco", (.02, .02, .022), .35, .8); vid = vidrio()
tela = variar(material("tela", (.5, .48, .44), .95, brillo=.4), 60, (.42, .40, .36), (.58, .55, .5), .2)
led = material("led", (1, .62, .28), emis=0); foco = material("foco", (1, .72, .42), emis=0)
agua = material("agua", (.04, .32, .36), .03, trans=.75, ior=1.33); azul = variar(material("alberca", (.05, .3, .36), .3), 12, (.03, .24, .3), (.09, .4, .46))
co = agua.nodo("ShaderNodeTexNoise", noise_dimensions="4D"); co.inputs["Scale"].default_value = 2.6; tc = agua.nodo("ShaderNodeTexCoord"); agua.une(tc.outputs["Object"], co.inputs["Vector"])
bu = agua.nodo("ShaderNodeBump"); bu.inputs["Strength"].default_value = .28; bu.inputs["Distance"].default_value = .06; agua.une(co.outputs[0], bu.inputs["Height"]); agua.une(bu.outputs[0], agua.b.inputs["Normal"])
anima_valor(co.inputs["W"], 0, DUR, 0, 4, lambda x: x)
tierra = material("tierra", (.012, .013, .015), .95); anima_valor(tierra.b.inputs["Base Color"], 8.6, 10, (.012, .013, .015, 1), (.035, .06, .015, 1))
hojaM = [material(f"hoja{i}", c, .55) for i, c in enumerate([(.055, .13, .025), (.09, .18, .035), (.14, .21, .05)])]
for h in hojaM: h.b.inputs["Subsurface Weight"].default_value = .15
tronco = variar(material("tronco", (.12, .08, .05), .9), 8, (.07, .045, .03), (.17, .12, .08), .4, (3, 3, 1))

# --- base
caja("base", -9, 9, -14.5, 10, -.55, -.03, papel, .06, 4)
ms = material("suelo", (.012, .013, .015), .5); sm = next(x for x in ms.n if x.type == "OUTPUT_MATERIAL")
gc = ms.nodo("ShaderNodeTexCoord"); ln = ms.nodo("ShaderNodeVectorMath", operation="LENGTH"); rg = ms.nodo("ShaderNodeMapRange"); rg.interpolation_type = "SMOOTHSTEP"; rg.inputs[1].default_value, rg.inputs[2].default_value = 15, 27
tp = ms.nodo("ShaderNodeBsdfTransparent"); mz = ms.nodo("ShaderNodeMixShader"); ms.une(gc.outputs["Object"], ln.inputs[0]); ms.une(ln.outputs["Value"], rg.inputs[0]); ms.une(rg.outputs[0], mz.inputs[0]); ms.une(ms.b.outputs[0], mz.inputs[1]); ms.une(tp.outputs[0], mz.inputs[2]); ms.une(mz.outputs[0], sm.inputs[0])
suelo = malla("suelo", [(-400, -400, 0), (400, -400, 0), (400, 400, 0), (-400, 400, 0)], [(0, 1, 2, 3)], ms); suelo.location = (0, -2.5, -.56)
for i_, a_, b_ in ((1, 15, 120), (2, 27, 390)): anima_valor(rg.inputs[i_], 10.2, 12.2, a_, b_, lambda x: x ** 3)
anima_valor(ms.b.inputs["Base Color"], 6.5, 9, (.012, .013, .015, 1), (.30, .36, .41, 1)); anima_valor(ms.b.inputs["Base Color"], 10.6, 13.6, (.30, .36, .41, 1), (.05, .035, .035, 1))

# --- plano
def trazo(x0, y0, x1, y1, t, d=.7, g=.05, m=linea, z=-.025, h=.012):
    L = math.hypot(x1 - x0, y1 - y0)
    o = malla("trazo", [(0, -g/2, 0), (L, -g/2, 0), (L, g/2, 0), (0, g/2, 0), (0, -g/2, h), (L, -g/2, h), (L, g/2, h), (0, g/2, h)], CAJA, m)
    o.location = (x0, y0, z); o.rotation_euler.z = math.atan2(y1 - y0, x1 - x0); aparece(o, t); anima(o, "scale", t, t + d, (.001, 1, 1), (1, 1, 1), ambos); PL.append(o); return o
PL = []
def rect(x0, x1, y0, y1, t, **k):
    for i, (a, b) in enumerate((((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0)))): trazo(*a, *b, t + i * .16, **k)
for i in range(17): trazo(-8, -13 + i * 1.4, 8, -13 + i * 1.4, .02 * i, .9, .014, tenue, z=-.03)
for i in range(12): trazo(-7.7 + i * 1.4, -13.4, -7.7 + i * 1.4, 9.4, .02 * i, .9, .014, tenue, z=-.03)
rect(-4, 4, -5, 6, .5, g=.13); rect(-3.8, 3.8, -4.8, 5.8, .65, g=.04)
trazo(-4, 1.8, 1.2, 1.8, 1.1, g=.09); trazo(2.2, 1.8, 4, 1.8, 1.25, g=.09); trazo(0, 1.8, 0, 6, 1.35, g=.09); trazo(-4, -1.4, -2, -1.4, 1.4, g=.09)
rect(-3.5, 2.5, -7.6, 3, 1.3, g=.07, m=lineaL); rect(.6, 6.6, -12.2, -8.9, 1.5, g=.06)
for i in range(9): trazo(2.6, 2.3 + i * .3, 3.8, 2.3 + i * .3, 1.5 + i * .03, .3, .03)
for (a, b, c, d) in ((-5.2, -5, -5.2, 6), (5.2, -5, 5.2, 6), (-4, 7.2, 4, 7.2)):  # cotas
    trazo(a, b, c, d, 1.7, .6, .03, lineaL); h = a == c
    for (u, v) in ((a, b), (c, d)): trazo(*((u - .25, v, u + .25, v) if h else (u, v - .25, u, v + .25)), 1.75, .2, .03, lineaL)
for i in range(24):  # abatimiento de puerta
    a, b = math.pi / 2 * i / 24, math.pi / 2 * (i + 1) / 24; trazo(4 + math.cos(a), .4 + math.sin(a), 4 + math.cos(b), .4 + math.sin(b), 1.7 + i * .015, .05, .03)
for o in PL: anima(o, "location", 8.2, 9, tuple(o.location), (o.location.x, o.location.y, -.12), ambos)

# --- muros con vanos
def muro(nombre, eje, fijo, a, b, z0, h, vanos, m, t, g=.24, d=1.0, vidrios=True, tv=7.0):
    """eje 'x': corre en x con y fijo. vanos: (ini, fin, antepecho, dintel, divisiones)"""
    P = []; f0, f1 = fijo - g / 2, fijo + g / 2
    B = lambda u0, u1, za, zb, e0=f0, e1=f1: (u0, u1, e0, e1, za, zb) if eje == "x" else (e0, e1, u0, u1, za, zb)
    u = a
    for (v0, v1, za, zb, n) in sorted(vanos):
        if v0 > u + 1e-4: P.append(B(u, v0, z0, z0 + h))
        if za > 0: P.append(B(v0, v1, z0, z0 + za))
        if zb < h: P.append(B(v0, v1, z0 + zb, z0 + h))
        u = v1
        q = .05; F = [B(v0, v1, z0+za, z0+za+q, fijo-.04, fijo+.04), B(v0, v1, z0+zb-q, z0+zb, fijo-.04, fijo+.04)]
        for i in range(n + 1): c = v0 + (v1 - v0 - q) * i / n; F.append(B(c, c + q, z0+za, z0+zb, fijo-.04, fijo+.04))
        k = cajas(nombre + "marco", F, marco, bisel=.004); aparece(k, tv); anima(k, "scale", tv, tv + .6, (1, 1, .001), (1, 1, 1))
        if vidrios:
            w = cajas(nombre + "vid", [B(v0 + .03, v1 - .03, z0+za+.03, z0+zb-.03, fijo-.006, fijo+.006)], vid, bisel=0); aparece(w, tv + .25); anima(w, "scale", tv + .25, tv + .9, (1, 1, .001), (1, 1, 1))
    if u < b: P.append(B(u, b, z0, z0 + h))
    o = cajas(nombre, P, m); aparece(o, t); anima(o, "scale", t, t + d, (1, 1, .001), (1, 1, 1)); return o
muro("norte", "x", 6, -4.12, 4.12, 0, 3, [], estuco, 3.0)
muro("oeste", "y", -4, -5, 6, 0, 3, [(-3.5, 0, .9, 2.5, 3)], estuco, 3.15)
muro("este", "y", 4, -5, 6, 0, 3, [(-4.6, -.6, 0, 2.75, 3), (.4, 1.4, 0, 2.6, 1), (2.6, 5.2, 1, 2.6, 2)], estuco, 3.3)
muro("sur", "x", -5, -3.88, 3.88, 0, 3, [(-3.5, 3.6, 0, 2.75, 4)], estuco, 3.45)
muro("int1", "x", 1.8, -3.88, 3.88, 0, 3, [(1.2, 2.2, 0, 2.3, 1)], estuco, 3.6, .14, vidrios=False)
muro("int2", "y", 0, 1.87, 5.88, 0, 3, [], estuco, 3.7, .14)
def cae(o, t, dz=5, d=.85): z = o.location.z; aparece(o, t); anima(o, "location", t, t + d, (o.location.x, o.location.y, z + dz), tuple(o.location), sal); return o
piso = caja("piso", -3.9, 3.9, -4.9, 5.9, -.02, .02, pisom, 0); aparece(piso, 3.2)
cae(caja("losa1", -4.45, 4.75, -5.6, 6.45, 3.0, 3.3, concreto, .012), 5.0, 4)
torre = caja("torre", 2.72, 3.12, -1.6, 3.1, 0, 7.3, concreto, .012); aparece(torre, 4.0); anima(torre, "scale", 4.0, 5.4, (1, 1, .001), (1, 1, 1))
muro("a_oeste", "y", -3.5, -7.5, 3, 3.3, 3, [], estuco, 5.3, .2, .8)
muro("a_norte", "x", 3, -3.4, 2.4, 3.3, 3, [(-1, 1.4, .9, 2.4, 2)], estuco, 5.4, .2, .8)
muro("a_este", "y", 2.4, -7.5, 3, 3.3, 3, [(-7.1, -5.2, .0, 2.7, 1), (-3.6, -2.0, .8, 2.4, 1)], estuco, 5.5, .2, .8, tv=7.2)
muro("a_sur", "x", -7.3, -3.4, 2.3, 3.3, 3, [(-3.2, 2.1, 0, 2.75, 3)], estuco, 5.6, .2, .8, tv=7.2)
cae(caja("losa0", -3.62, 2.52, -7.75, 3.1, 3.04, 3.32, concreto, .012), 5.2, 4)
cae(caja("losa2", -3.95, 2.95, -8.5, 3.4, 6.3, 6.56, concreto, .012), 6.2, 4)
pared_int = caja("a_int", -3.4, 2.3, -3.9, -3.78, 3.3, 6.3, nogal); aparece(pared_int, 6)
# celosía de madera, lama por lama
def lama(x0, x1, y0, y1, z0, z1, t): o = caja("lama", x0, x1, y0, y1, z0, z1, nogal, .004); aparece(o, t); anima(o, "scale", t, t + .55, (1, 1, .001), (1, 1, 1))
i = 0; y = -5.08
while y < 3.0:
    if not -3.66 < y < -1.98: lama(2.5, 2.58, y, y + .07, 3.34, 6.28, 6.8 + i * .016); i += 1
    else: lama(2.5, 2.58, y, y + .07, 3.34, 4.08, 6.8 + i * .016); lama(2.5, 2.58, y, y + .07, 5.72, 6.28, 6.8 + i * .016); i += 1
    y += .125
for i in range(20): lama(-3.9 + 0 * i, -3.82, 0, 0, 0, 0, 7) if False else None
# --- exterior
for i in range(30):
    o = caja("tabla", -4.4, 5.2, -5.75 - i * .15 + .012 - .14, -5.75 - i * .15 - .0, -.03, .06, deckm, .006); t = 7.4 + i * .03; aparece(o, t); anima(o, "scale", t, t + .5, (.001, 1, 1), (1, 1, 1))
borde = cajas("borde", [(.3, 6.9, -12.5, -12.2, -.03, .1), (.3, 6.9, -10.42, -10.3, -.03, .1), (.3, .6, -12.2, -10.42, -.03, .1), (6.6, 6.9, -12.2, -10.42, -.03, .1)], concreto); aparece(borde, 7.8); anima(borde, "scale", 7.8, 8.5, (1, 1, .001), (1, 1, 1))
fondo = caja("fondo", .6, 6.6, -12.2, -10.42, -.027, -.015, azul, 0); aparece(fondo, 8.0)
ag = malla("agua", [(.6, -12.2, 0), (6.6, -12.2, 0), (6.6, -10.42, 0), (.6, -10.42, 0)], [(0, 1, 2, 3)], agua, (3.6, -11.3, 0)); aparece(ag, 8.2); anima(ag, "location", 8.2, 9.2, (3.6, -11.3, -.02), (3.6, -11.3, .06))
for i in range(7):
    o = caja("paso", 5.0 - .1, 6.6, .55 - i * 1.05 - .75, .55 - i * 1.05, -.03, .05, concreto, .02, 3); aparece(o, 8 + i * .07); anima(o, "scale", 8 + i * .07, 8.5 + i * .07, (.001, .001, 1), (1, 1, 1), rebote)
# pasto por parcelas (crece desde la casa)
def pasto(x0, x1, y0, y1, dens=230):
    n = int((x1 - x0) * (y1 - y0) * dens); X = rng.uniform(x0, x1, n); Y = rng.uniform(y0, y1, n); A = rng.uniform(0, 6.283, n); H = rng.uniform(.05, .13, n); W = .011; I = rng.uniform(-.04, .04, (n, 2))
    v = np.empty((n, 3, 3)); dx, dy = np.cos(A) * W, np.sin(A) * W
    v[:, 0] = np.stack([X - dx, Y - dy, np.zeros(n)], 1); v[:, 1] = np.stack([X + dx, Y + dy, np.zeros(n)], 1); v[:, 2] = np.stack([X + I[:, 0], Y + I[:, 1], H], 1)
    me = bpy.data.meshes.new("pasto"); me.vertices.add(n * 3); me.vertices.foreach_set("co", v.ravel()); me.loops.add(n * 3); me.loops.foreach_set("vertex_index", np.arange(n * 3)); me.polygons.add(n); me.polygons.foreach_set("loop_start", np.arange(n) * 3); me.update()
    for h in hojaM: me.materials.append(h.m)
    me.polygons.foreach_set("material_index", rng.integers(0, 3, n)); o = bpy.data.objects.new("pasto", me); o.location.z = -.02; s.collection.objects.link(o); return o
caja("cesped", -8.8, 8.8, -14.3, 9.8, -.05, -.028, tierra, 0)
zonas = [(-8.8, -4.6, -14.3, -6), (-8.8, -4.6, -6, 2), (-8.8, -4.6, 2, 9.8), (-4.6, .2, -14.3, -10.35), (.2, 7, -14.3, -12.6), (7, 8.8, -14.3, -6), (6.7, 8.8, -6, 2), (4.3, 8.8, 1.2, 9.8), (-4.6, 4.3, 6.6, 9.8), (5.3, 7, -10.2, -6.6)]
for z in zonas: o = pasto(*z); t = 8.7 + math.hypot((z[0] + z[1]) / 2, (z[2] + z[3]) / 2) * .05; aparece(o, t); anima(o, "scale", t, t + .9, (1, 1, .001), (1, 1, 1))
def arbol(x, y, alto, t, semilla, hojas=9000, esc=1):
    r = random.Random(semilla); v, c, puntas = [], [], []
    def rama(p, d, l, g, niv):
        q = p + d * l; ej = d.orthogonal().normalized(); ek = d.cross(ej); n = len(v)
        for (P, G) in ((p, g), (q, g * .68)):
            for i in range(7): a = 6.2832 * i / 7; v.append(tuple(P + (ej * math.cos(a) + ek * math.sin(a)) * G))
        c.extend((n + i, n + (i + 1) % 7, n + 7 + (i + 1) % 7, n + 7 + i) for i in range(7))
        if niv >= 2: puntas.extend((p.lerp(q, k), niv) for k in (.4, .7, 1))
        if niv < 5:
            for _ in range(3 if niv < 3 else 2):
                e = (d + Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-.25, .7))) * (.62 if niv else .5)).normalized(); rama(q, e, l * r.uniform(.62, .84), g * .64, niv + 1)
    rama(Vector((0, 0, 0)), Vector((r.uniform(-.08, .08), r.uniform(-.08, .08), 1)).normalized(), alto * .3, .055 * alto / 3.2, 0)
    a = malla("arbol", v, c, tronco, suave=True); lv, lc = [], []
    for k in range(hojas):
        p, _ = r.choice(puntas); p = p + Vector((r.gauss(0, .16), r.gauss(0, .16), r.gauss(0, .12))) * alto / 4
        d = Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-.7, .6))).normalized(); w = d.orthogonal().normalized(); w.rotate(__import__("mathutils").Quaternion(d, r.uniform(0, 6))); L = r.uniform(.11, .2); n = len(lv)
        lv += [tuple(p), tuple(p + d * L * .5 + w * L * .28), tuple(p + d * L), tuple(p + d * L * .5 - w * L * .28)]; lc.append((n, n + 1, n + 2, n + 3))
    h = malla("hojas", lv, lc, hojaM[semilla % 3]); h.data.materials.append(hojaM[(semilla + 1) % 3].m); h.data.polygons.foreach_set("material_index", [r.randint(0, 1) for _ in lc]); h.parent = a
    a.location = (x, y, -.03); aparece(a, t); aparece(h, t); anima(a, "scale", t, t + 1.3, (.001,) * 3, (esc,) * 3, rebote); return a
arbol(-6.6, -8.6, 5.6, 9.0, 3, 17000); arbol(7.2, 4.6, 5.2, 9.3, 8, 16000); arbol(-6.4, 7.0, 6.4, 9.2, 5, 18000); arbol(7.7, -7.6, 3.0, 9.4, 11, 8000); arbol(-2.6, -12.4, 2.6, 9.5, 14, 7000)
def arbusto(x, y, r_, t, k):
    r = random.Random(k); v, c = [], []
    for _ in range(1500):
        d = Vector((r.gauss(0, 1), r.gauss(0, 1), abs(r.gauss(0, 1)))).normalized(); p = d * r_ * r.uniform(.55, 1); u = (d + Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-.4, 1))) * .8).normalized(); w = u.orthogonal().normalized(); L = r.uniform(.07, .13); n = len(v)
        v += [tuple(p), tuple(p + u * L * .5 + w * L * .3), tuple(p + u * L), tuple(p + u * L * .5 - w * L * .3)]; c.append((n, n + 1, n + 2, n + 3))
    o = malla("arbusto", v, c, hojaM[k % 3]); o.location = (x, y, -.02); aparece(o, t); anima(o, "scale", t, t + .8, (.001,) * 3, (1,) * 3, rebote)
for k, (x, y, r_) in enumerate([(4.75, 2.5, .38), (4.8, 3.3, .46), (4.75, 4.2, .4), (4.8, 5.0, .5), (-5.0, -5.6, .5), (-5.1, -6.7, .42), (7.6, -11.4, .5), (7.7, -12.4, .4), (-.3, -11.4, .42), (-.4, -12.2, .34)]): arbusto(x, y, r_, 9.3 + k * .05, k)
# --- interior
def mueble(n, L, m, b=.05, seg=4, t=6.9): o = cajas(n, L, m, bisel=b, seg=seg); aparece(o, t); return o
mueble("sofa", [(-2.9, -.5, -1.0, -.1, .12, .45), (-2.9, -.5, -.3, -.05, .45, .85), (-2.9, -2.65, -1.0, -.05, .45, .65), (-.75, -.5, -1.0, -.05, .45, .65)], tela)
mueble("mesa", [(-2.2, -1.1, -2.5, -1.8, .3, .36), (-2.1, -2.03, -2.4, -1.9, 0, .3), (-1.27, -1.2, -2.4, -1.9, 0, .3)], nogal, .01, 2)
mueble("isla", [(1.6, 3.2, -3.9, -1.4, 0, .9)], concreto, .01, 2); mueble("cubierta", [(1.55, 3.25, -3.95, -1.35, .9, .95)], estuco, .01, 2)
mueble("tapete", [(-3.2, -.4, -3, -.9, .02, .035)], tela, .005, 2)
mueble("muro_madera", [(-3.86, 3.86, 1.68, 1.73, 0, 3)], nogal, 0, 1)
mueble("cama", [(-1.8, .3, -6.1, -4.1, 3.4, 3.75), (-1.9, .4, -4.05, -3.92, 3.35, 4.3)], tela, .06)
mueble("lamparas", [(2.35, 2.45, -3.4, -3.3, 1.75, 1.95), (2.35, 2.45, -2.7, -2.6, 1.75, 1.95), (2.35, 2.45, -2.0, -1.9, 1.75, 1.95), (-1.7, -1.62, -2.2, -2.12, 2.92, 2.98)], foco, .01, 2)
for i in range(2):  # camastros
    x = 1.6 + i * 1.5; o = mueble("camastro", [(x, x + .7, -9.95, -8.4, .22, .34), (x, x + .7, -8.45, -7.75, .3, .42), (x + .05, x + .1, -9.8, -7.9, .06, .24), (x + .6, x + .65, -9.8, -7.9, .06, .24)], tela, .03, 3, 8.9)
tiras = cajas("tiras", [(-4.3, 4.6, -5.5, -5.47, 2.97, 3.0), (4.62, 4.65, -5.5, 6.3, 2.97, 3.0), (-3.5, 2.4, -7.7, -7.67, 3.01, 3.04), (-3.8, 2.8, -8.4, -8.37, 6.27, 6.3)], led, bisel=0); aparece(tiras, 7)
# --- luces
T0, T1 = 10.6, 13.6
for m_, v in ((led, 7), (foco, 22)): anima_valor(m_.b.inputs["Emission Strength"], 12.0, 12.9, 0, v)
ints = [luz("sala", "AREA", (-1, -2.6, 2.9), 0, (1, .66, .36), 3.5, (-1, -2.6, 0)), luz("cocina", "AREA", (2.4, -2.6, 2.9), 0, (1, .66, .36), 1.6, (2.4, -2.6, 0)), luz("rec", "AREA", (-.6, -5.6, 6.2), 0, (1, .64, .34), 3, (-.6, -5.6, 3)), luz("este", "AREA", (2.2, 3.9, 2.9), 0, (1, .66, .36), 2, (2.2, 3.9, 0)), luz("terraza", "AREA", (-.5, -6.6, 2.95), 0, (1, .62, .32), 4, (-.5, -6.6, 0))]
for l, e in zip(ints, (190, 120, 150, 90, 60)): anima(l.data, "energy", 12.0, 12.9, 0, e, ambos)
alb = luz("luzalb", "AREA", (3.6, -11.3, .02), 0, (.35, .9, 1), 5, (3.6, -11.3, 3), 1.4); anima(alb.data, "energy", 12.3, 13.2, 0, 45, ambos)
sol = luz("sol", "SUN", (0, 0, 20), 0, (1, .95, .88), math.radians(1.2))
az = curva_suave([(0, -75), (6, -62), (10.5, -40), (T1, -14), (DUR, -10)]); el = curva_suave([(0, 62), (6, 52), (10.5, 34), (T1, 4), (DUR, 2)]); en = curva_suave([(0, .5), (3, .9), (7, 3.4), (10.6, 4), (12.6, 1.6), (T1, .25), (DUR, .12)])
for f in range(1, s.frame_end + 2):
    t = (f - 1) / FPS; a, e = math.radians(az(t)), math.radians(el(t)); d = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e)))
    sol.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); sol.keyframe_insert("rotation_euler", frame=f); sol.data.energy = en(t); sol.data.keyframe_insert("energy", frame=f)
    k = ambos((t - 9.8) / 2.8); sol.data.color = (1, .95 - .5 * k, .88 - .72 * k); sol.data.keyframe_insert("color", frame=f)
w = mundo((.5, .55, .62), (.45, .56, .75), .35, ((.012, .013, .015), (.012, .013, .015)))
anima_valor(w["fuerza"].inputs[1], 6, 9, .35, .95); anima_valor(w["fuerza"].inputs[1], T0, T1, .95, .62)
for i, (a, b) in ((6, ((.5, .55, .62, 1), (.75, .34, .2, 1))), (7, ((.45, .56, .75, 1), (.10, .17, .42, 1)))): anima_valor(w["luz"].inputs[i], T0, T1, a, b)
C = w["cam"].inputs; N = (.012, .013, .015, 1)
anima_valor(C[6], 6.5, 9, N, (.42, .5, .56, 1)); anima_valor(C[7], 6.5, 9, N, (.12, .24, .42, 1)); anima_valor(C[6], T0, T1, (.42, .5, .56, 1), (.62, .2, .09, 1)); anima_valor(C[7], T0, T1, (.12, .24, .42, 1), (.018, .035, .11, 1))
camara(s, [(0, -90, 86, 39, (0, -1.8, 0)), (2.7, -90, 80, 37, (0, -1.8, 0)), (6, -66, 40, 40, (0, -2.2, 1.6)), (9.5, -50, 21, 39, (.2, -2.6, 2.4)), (13.2, -57, 9.5, 40, (.1, -3, 2.9)), (DUR, -62, 7.5, 37, (0, -3.2, 3.0))], 50)
salir(s, "arquitectura", {"plano": (4, 6, 0), "estructura": (3.12, -1.6, 7.3), "madera": (2.6, 0, 5), "luz": (-.5, -7.5, 5)})
