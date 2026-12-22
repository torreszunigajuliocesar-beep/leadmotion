"""Papeles volando que se ordenan en tres pilas. Para contadores, abogados y despachos."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
from papel import *; import papel as P
s = inicia([(0, -90, 16, 17, (0, 0, 2.2)), (3, -98, 24, 19, (0, 0, 2.2)), (6.2, -106, 27, 19.4, (0, 0, 2.2)), (10.5, -78, 24, 18.4, (0, 0, 2.2)), (12, -78, 24, 18.4, (0, 0, 2.2))], "#BFD6C8", .8)
T = []; an = math.radians; ESC = "#23464B"
corte(rect(60, 60), ESC, (0, 0, -.05), (0, 0, 0), .06); corte(circ(12, n=90), "#2F5D62", (0, 6.0, 3), g=.05); corte(circ(9.4, n=90), "#3B7075", (0, 5.9, 3), g=.05); corte(circ(6.8, n=80), "#4A878B", (0, 5.8, 3), g=.05); corte(rect(80, 60), ESC, (0, 6.2, 0), g=.05)
corte(rect(8.2, 4.4), "#C98A54", (0, 0, 0), (0, 0, 0), .08); corte(rect(7.8, 4.0), "#D9A06B", (0, 0, .04), (0, 0, 0), .04)
nu, nv = 8, 10; caras = rejilla(nu, nv); A, B = 1.5, 2.0; uv = np.array([(i/nu, j/nv) for i in range(nu+1) for j in range(nv+1)]); pl = np.c_[(uv - .5) * (A, B), np.zeros(len(uv))]
pilas = ((-2.35, "#EF5B3C", 17, "Facturas"), (0, "#FFC83D", 25, "Contratos"), (2.35, "#8FCB7A", 21, "Nómina")); g = .055; todos = [(p, k) for k in range(25) for p in range(3) if k < pilas[p][2]]; n = len(todos)
for i, (p, k) in enumerate(todos):
    x, c, tot, _ = pilas[p]; color = c if k % 6 == 5 or k == tot - 1 else ("#F7F3EA", "#EFE8D8", "#FFFFFF")[i % 3]
    o = P._malla(pl, caras, color, .025, uv, True, True); o.shape_key_add(name="b"); kb = o.shape_key_add(name="c"); a1, a2, f1 = R.uniform(.12, .32), R.uniform(-.2, .2), R.uniform(0, 6)
    for q, v in enumerate(pl): kb.data[q].co = (v[0], v[1], a1*math.sin(v[0]*2.2 + v[1]*1.3 + f1) + a2*v[1]*v[0])
    r, th, zz = R.uniform(1.3, 4.0), R.uniform(0, 2*math.pi), R.uniform(.2, 5.2) + (1.2 if k > 14 else 0); t = 2.75 + 2.7 * (i / n) ** .9; w = R.uniform(.5, .9)
    e0 = Euler([R.uniform(-1.5, 1.5) for _ in range(3)]); fin = Vector((x + R.gauss(0, .025), R.gauss(0, .025), .1 + g*k)); ef = Euler((0, 0, R.gauss(0, .025))); sp = [R.uniform(-1.2, 1.2) for _ in range(3)]
    o.keyframe_insert  # las poses se hornean una por una: remolino y luego viaje a su pila
    ult = None
    for f in range(1, DUR*C.FPS + 1):
        tt = (f - 1) / C.FPS; q = (tt - t) / .62
        if q >= 1.05: break
        u = min(tt, t); acel = 1 + max(0, u - 1.6) * .55; th_ = th + w*u*acel; caos = Vector((r*1.05*math.cos(th_), r*.62*math.sin(th_) - .3, zz + .35*math.sin(u*2 + f1))); ec = Euler([a + b*u for a, b in zip(e0, sp)])
        m = ambos(q); o.location = caos.lerp(fin, m) + Vector((0, 0, 1.6*math.sin(math.pi*m)*(1 if m < 1 else 0))); o.rotation_mode = "QUATERNION"; qq = ec.to_quaternion().slerp(ef.to_quaternion(), m)
        if ult and qq.dot(ult) < 0: qq.negate()
        ult = qq.copy(); o.rotation_quaternion = qq; kb.value = 1 - m
        o.keyframe_insert("location", frame=f); o.keyframe_insert("rotation_quaternion", frame=f); kb.keyframe_insert("value", frame=f)
    if i % 2 == 0: suena(t + .55, "toc" if i % 6 == 0 else "tic", x/3)
for t in (.3, .8, 1.3, 1.8, 2.3): suena(t, "hoja", R.uniform(-.7, .7))
for i, (x, c, tot, nom) in enumerate(pilas):  # etiquetas de pie delante de cada pila
    b = vacio((x, -1.42, .1)); o = corte([(-.92, 0), (.92, 0), (.92, .5), (.78, .64), (-.78, .64), (-.92, .5)], c, padre=b, rot=(an(78), 0, 0)); pop(o, 6.1 + .18*i); tam = min(.36, 1.55 / sum(ancho(nom, 1))); xx = -sum(ancho(nom, tam))/2
    for ch, av in zip(nom, ancho(nom, tam)): l = P._letra(ch, tam, NEGRO, (xx, -.06, .2), b); l.rotation_euler = (an(78), 0, 0); pop(l, 6.35 + .18*i, .3, son=None); xx += av
ch = vacio((0, -.1, 1.55)); o = corte(suave([((1.0 + .09*(i % 2))*math.cos(i*math.pi/14), (1.0 + .09*(i % 2))*math.sin(i*math.pi/14)) for i in range(28)], 3), "#C6FF00", padre=ch); pop(o, 7.05, .6, son="sello", giro=2.5); T.append(o); o = corte([(-.52, .02), (-.3, .24), (-.1, .02), (.38, .5), (.58, .28), (-.1, -.42)], NEGRO, (0, -.06, 0), padre=ch); pop(o, 7.35, son="golpe")
mueve(ch, 0, .1, (0, -.1, 2.6), (0, -.1, 2.62)); gira(ch, 7.6, 10.8, an(-14), an(14), 2)
for i in range(26): a = i*2.4; x, z = 3.3*math.cos(a)*R.uniform(.5, 1), 2.7 + 2.6*abs(math.sin(a))*R.uniform(.5, 1); o = corte(rect(.17, .26), ("#EF5B3C", "#FFC83D", "#8FCB7A", "#F7F3EA")[i % 4], (0, -.5, 2.6), (R.uniform(0, 3), R.uniform(0, 3), 0), .015); aparece(o, 7.35); mueve(o, 7.35, 8.0, (0, -.5, 2.6), (x, -.8, z), sal); mueve(o, 8.0, 9.9 + R.random(), (x, -.8, z), (x + R.uniform(-.4, .4), -.9, .1 if abs(x) > 3.9 else .12), lambda q: q*q); gira(o, 7.35, 9.9, 0, R.uniform(4, 9), 1, lambda q: q)
titulo(["¿Así se ve", "tu papeleo?"], .5, 2.9); titulo(["Así se ve", "en orden."], 6.6, 10.35, "#EF5B3C", BLANCO)
termina(s, "papel_orden", T)
