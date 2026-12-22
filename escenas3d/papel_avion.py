"""Una bola de papel se abre, se dobla y despega. Para emprendedores y negocios."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
from papel import *
s = inicia([(0, -90, 7, 17, (0, 0, 0)), (4.6, -90, 4, 18.5, (0, 0, -.2)), (6, -97, 3, 21, (0, 0, 0)), (10.5, -83, 6, 20, (0, 0, .1)), (12, -83, 6, 20, (0, 0, .1))], "#8EC9E8", .8, 3.4, (-4, -13, 7))
T = []
corte(rect(50, 40), "#5DB1DE", (0, 7, 0), g=.05)
so = corte(circ(2.1), "#FFC83D", (2.0, 6.4, 3.0)); T.append(so)
for i in range(3): T.append(corte(circ(2.1 + .75*(i+1)), ("#7CC3E8", "#73BDE5", "#69B7E2")[i], (2.0, 6.5 + .12*i, 3.0)))
nu, nv = 60, 80; caras = rejilla(nu, nv); A, B = 1.55, 2.0
UV = np.array([((i/nu*2-1)*A, (j/nv*2-1)*B) for i in range(nu+1) for j in range(nv+1)]); uv01 = UV / (2*A, 2*B) + .5
rg = np.random.default_rng(4)
def arruga(k):
    """k=1 bola, k=0 hoja lisa."""
    c = rg_c; d = ((UV[:, None] - c[None]) ** 2).sum(2); o = np.argsort(d, 1)[:, :2]; d1 = np.sqrt(np.take_along_axis(d, o, 1)); borde = (d1[:, 1] - d1[:, 0])
    z = (np.minimum(borde, .5) - .2) * .9 * np.minimum(1, k*1.6) + rg_h[o[:, 0]] * .25 * k
    la, lo = UV[:, 1]/B*1.45, UV[:, 0]/A*3.0; r = .95 + (np.minimum(borde, .4) - .2)*.75 + rg_h[o[:, 0]]*.13; bola = np.c_[r*np.cos(la)*np.sin(lo), r*np.sin(la), r*np.cos(la)*np.cos(lo)]
    h = np.c_[UV * (1 - .12*k), z]; q = ambos(min(1, max(0, (k - .15) / .85))); return h*(1-q) + bola*q
rg_c = rg.uniform((-A, -B), (A, B), (46, 2)); rg_h = rg.uniform(-1, 1, 46)
def dobla(v, p, dir_, ang):
    """Gira alrededor de la recta (p, dir_) lo que queda a su derecha."""
    d = np.array([*dir_, 0.]); d /= np.linalg.norm(d); p = np.array([*p, 0.]); n = np.array([d[1], -d[0], 0]); w = v - p; lado = w @ n > 1e-6; k = d; c, s_ = math.cos(ang), math.sin(ang); r = w*c + np.cross(k, w)*s_ + np.outer(w @ k, k)*(1-c); o = v.copy(); o[lado] = (r + p)[lado]; return o
def avion(k):
    e = lambda a, b: ambos((k - a) / (b - a)); v = plano.copy(); m = math.radians
    v = dobla(v, (0, B), (-1, 1), m(-174)*e(0, .22)); v = espejo(v, (0, B), (-1, 1), m(-174)*e(.05, .27))
    b = (-math.sin(m(22.5)), math.cos(m(22.5))); v = dobla(v, (0, B), b, m(-172)*e(.3, .5)); v = espejo(v, (0, B), b, m(-172)*e(.35, .55))
    q = e(.6, .8); w = e(.76, 1); q1 = m(82)*q; x = np.abs(v[:, 0]); sg = np.sign(v[:, 0]); al = .34  # quilla y alas
    yy, zz = v[:, 1], v[:, 2]; dentro = np.minimum(x, al); fuera_ = np.maximum(0, x - al); an = q1 - (q1 + m(7)) * w
    X = dentro*math.cos(q1) + fuera_*np.cos(an); Z = dentro*math.sin(q1) + fuera_*np.sin(an) + zz*(1 - .5*q)
    return np.c_[sg*X, yy, Z]
def espejo(v, p, d, a): m = v * (-1, 1, 1); return dobla(m, p, d, a) * (-1, 1, 1)
g = vacio((0, -1, -.4))
secuencia(lambda k: arruga(1 - ambos(k)), caras, 1.45, 2.6, "#F7F3EA", g, fin=2.67)
anima(g, "location", .5, .95, (0, -1, 6), (0, -1, -.4), rebote)
for t in (1.45, 1.65, 1.85, 2.05, 2.3): suena(t, "arruga", R.uniform(-.4, .4))
def pliegues():
    """Malla exacta del avión: corta los triángulos por cada doblez, en la hoja ya doblada."""
    pl = [np.array(p, float) for p in ((-A, -B, 0), (A, -B, 0), (A, B, 0), (0, B, 0), (-A, B, 0))]; po_ = [p.copy() for p in pl]; tr = [(0, 1, 3), (1, 2, 3), (0, 3, 4)]; b = (-math.sin(math.radians(22.5)), math.cos(math.radians(22.5)))
    def cortar(p, d):
        nonlocal tr
        d = np.array([*d, 0.]) / np.linalg.norm(d); n = np.array([d[1], -d[0], 0]); p = np.array([*p, 0.]); L = [float((q - p) @ n) for q in po_]; nue = {}; r = []
        def medio(i, j):
            k = (min(i, j), max(i, j))
            if k not in nue: f = L[i] / (L[i] - L[j]); nue[k] = len(pl); pl.append(pl[i] + (pl[j] - pl[i])*f); po_.append(po_[i] + (po_[j] - po_[i])*f); L.append(0.)
            return nue[k]
        for t in tr:
            lados = [[], []]
            for q in range(3):
                i, j_ = t[q], t[(q+1) % 3]; a_, b_ = L[i], L[j_]
                if a_ >= -1e-7: lados[0].append(i)
                if a_ <= 1e-7: lados[1].append(i)
                if a_ * b_ < -1e-14 and abs(a_) > 1e-7 and abs(b_) > 1e-7: m_ = medio(i, j_); lados[0].append(m_); lados[1].append(m_)
            for l in lados:
                if len(l) >= 3 and max(abs(L[q]) for q in l) > 1e-7: r += [(l[0], l[q], l[q+1]) for q in range(1, len(l) - 1)]
        tr = r
    for d, an_ in (((-1, 1), 0), (b, 1)):
        for esp in (1, -1):
            cortar((0, B), (d[0]*esp, d[1])); v = np.array(po_); v = dobla(v, (0, B), d, -math.pi) if esp == 1 else espejo(v, (0, B), d, -math.pi); v[:, 2] = 0; po_[:] = list(v)
    for x in (0, .34, -.34): cortar((x, 0), (0, 1))
    return np.array(pl), tr
plano, cavion = pliegues()
suena(.75, "golpe"); ob = secuencia(avion, cavion, 2.67, 4.75, "#F7F3EA", g, previa=False)
for t in (2.75, 2.95, 3.3, 3.45, 3.95, 4.35): suena(t, "dobla", R.uniform(-.4, .4))
sp = lambda a: (math.sin(a), 0, math.cos(a)); F = (0, -1, 0)
orienta(g, [(.95, sp(0), F), (1.2, sp(.6), F), (1.45, sp(-.2), F), (2.4, sp(0), F), (4.3, sp(0), F), (4.8, (.5, .3, .9), (-.5, -.8, .5)), (5.4, (1, -.25, .3), (-.1, -.75, .7)), (6.3, (1, -.35, .02), (.1, -.6, .8)), (7.6, (1, -.2, .3), (-.15, -.8, .6)), (9, (1, -.38, .05), (.1, -.62, .8)), (10.6, (1, -.25, .22), (0, -.7, .7))])
po = [(4.75, (0, -1, -.4)), (5.3, (-1.5, -1.5, -1.2)), (6.3, (.5, -1.8, .9)), (7.6, (-.5, -1.6, .1)), (9, (.6, -1.9, 1.0)), (10.3, (.2, -1.8, .5))]
for (a, r0), (b, r1) in zip(po, po[1:]): anima(g, "location", a, b, r0, r1, ambos)
suena(4.9, "aire"); suena(5.5, "aire", .4)
# el mundo entra y corre hacia la izquierda
def corre(o, x, y, z, v, t, alto=0):
    ESCONDE.append((o, t)); p0 = (x, y, z - 15); anima(o, "location", t, t + .7, p0, (x - v*.7, y, z), rebote); anima(o, "location", t + .7, 10.95, (x - v*.7, y, z), (x - v*(10.95 - t), y, z), lambda q: q); T.append(o)
for i, (c, h, y, v, z) in enumerate((("#8FCB7A", 2.6, 4.5, .35, -4.6), ("#4FA56B", 2.2, 2.6, .7, -5.4), ("#2A7A5A", 1.7, .9, 1.2, -6.2))): o = corte(cerro(34, h, 7 + 2*i, -9), c, g=.05); corre(o, 4, y, z, v, 4.7 + .12*i); suena(4.7 + .12*i, "hoja")
cs = ("#EF5B3C", "#F7F3EA", "#FFC83D", "#3A4A8C")
for i in range(11):
    w, h = R.uniform(.9, 1.4), R.uniform(1.4, 3.2); x = -3 + i*1.5; b = corte([rect(w, h + 3, 0, (h - 3)/2)], cs[i % 4], g=.05); corre(b, x, 1.7 + .02*(i % 3), -4.3, .95, 5.1 + .08*i); suena(5.1 + .08*i, "pop", -.5 + i/11)
    for a in range(int(h / .5)):
        for e in (-.25, .25): corte(rect(.2, .24), cs[(i+3) % 4] if i % 4 != 1 else "#5DB1DE", (e*w, h - .4 - a*.5, .035), (0, 0, 0), .02, b)
for i, (x, y, z, w, v) in enumerate(((-2, 3.4, 2.2, 2.6, .8), (3.8, 4.6, 1.0, 2.2, .5), (5.6, .2, 2.7, 2.8, 1.5), (9, 2.8, 3.3, 2.4, .9), (1.5, -.2, -2.0, 2.0, 1.7), (11, -.3, -1.0, 2.6, 1.8))):
    o = corte(nube(w), "#FFFFFF", g=.05); corre(o, x, y, z, v, 5.0 + .12*i); corte([(a*.8, b*.72 + .02) for a, b in nube(w)], "#E3F1F8", (0, 0, .05), (0, 0, 0), .03, o)
titulo(["¿Una idea", "arrugada?"], .75, 2.75); titulo(["Dale forma."], 3.1, 4.7, "#EF5B3C", BLANCO); titulo(["Y despega."], 5.6, 10.35, "#FFC83D")
termina(s, "papel_avion", T)
