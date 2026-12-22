"""Estilo «Papel vivo»: papel recortado con canto, sombras reales y movimiento a 15 poses por segundo."""
import bpy, json, math, pathlib, random, re
import numpy as np
from mathutils import Vector, Matrix, Euler
import comun as C
from comun import sal, ambos, rebote, anima, aparece, camara, luz, Mat
C.FPS = 15; DUR = 12; R = random.Random(7); EV = []; FUENTE = None; CAM = None
LIMA, NEGRO, BLANCO = "#C6FF00", "#16171B", "#F7F3EA"
AQUI = pathlib.Path(__file__).resolve().parent
def suena(t, tipo, pan=0): EV.append((round(t, 3), tipo, round(pan, 2)))
def lin(h): h = h.lstrip("#"); return tuple(((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i+2], 16) / 255 for i in (0, 2, 4)))
_m = {}
def mat(color, renglones=False):
    """Fibra fina, manchas suaves y relieve. El ruido salta cada 3 cuadros: el temblor propio del stop motion."""
    k = (color, renglones)
    if k in _m: return _m[k]
    M = Mat("papel" + color); c = lin(color); b = M.b.inputs; b["Roughness"].default_value = .92; b["Specular IOR Level"].default_value = .15
    co = M.nodo("ShaderNodeTexCoord"); mp = M.nodo("ShaderNodeMapping"); M.une(co.outputs["Object"], mp.inputs[0])
    for f in range(1, DUR * C.FPS + 2, 3):
        mp.inputs["Location"].default_value = (R.random() * 9, R.random() * 9, 0)
        for g in (f, f + 2): mp.inputs["Location"].keyframe_insert("default_value", frame=g)
    def ruido(e, d): r = M.nodo("ShaderNodeTexNoise"); r.inputs["Scale"].default_value = e; r.inputs["Detail"].default_value = d; M.une(mp.outputs[0], r.inputs["Vector"]); return r
    a, g = ruido(1.6, 3), ruido(38, 6)
    mx = M.nodo("ShaderNodeMix", data_type="RGBA"); mx.inputs[6].default_value = (*[v * .86 for v in c], 1); mx.inputs[7].default_value = (*[min(1, v * 1.1 + .006) for v in c], 1)
    su = M.nodo("ShaderNodeMath", operation="ADD"); M.une(a.outputs[0], su.inputs[0]); M.une(g.outputs[0], su.inputs[1]); mr = M.nodo("ShaderNodeMapRange"); mr.inputs[1].default_value, mr.inputs[2].default_value = .7, 1.3
    M.une(su.outputs[0], mr.inputs[0]); M.une(mr.outputs[0], mx.inputs[0]); sale_ = mx.outputs[2]
    if renglones:
        se = M.nodo("ShaderNodeSeparateXYZ"); M.une(co.outputs["UV"], se.inputs[0])
        def op(o, x, y): n = M.nodo("ShaderNodeMath", operation=o); [M.une(v, n.inputs[i]) if hasattr(v, "links") else setattr(n.inputs[i], "default_value", v) for i, v in enumerate((x, y))]; return n.outputs[0]
        fr = op("FRACT", op("MULTIPLY", se.outputs[1], 11), 0); lin_ = op("LESS_THAN", fr, .3); u = op("MULTIPLY", op("GREATER_THAN", se.outputs[0], .14), op("LESS_THAN", se.outputs[0], .84)); w = op("MULTIPLY", op("GREATER_THAN", se.outputs[1], .09), op("LESS_THAN", se.outputs[1], .9))
        m2 = M.nodo("ShaderNodeMix", data_type="RGBA"); M.une(op("MULTIPLY", op("MULTIPLY", lin_, u), op("MULTIPLY", w, .55)), m2.inputs[0]); M.une(sale_, m2.inputs[6]); m2.inputs[7].default_value = (*lin("#5B6270"), 1); sale_ = m2.outputs[2]
    M.une(sale_, M.b.inputs["Base Color"])
    bu = M.nodo("ShaderNodeBump"); bu.inputs["Strength"].default_value = .22; bu.inputs["Distance"].default_value = .02; M.une(g.outputs[0], bu.inputs["Height"]); M.une(bu.outputs[0], M.b.inputs["Normal"])
    _m[k] = M; return M
def canto(color): c = [int(color.lstrip("#")[i:i+2], 16) for i in (0, 2, 4)]; return "#" + "".join(f"{int(v + (255 - v) * .45):02X}" for v in c)

# ---------- formas (plano XY local) ----------
def circ(r, x=0, y=0, n=48, ry=None): return [(x + r * math.cos(2*math.pi*i/n), y + (ry or r) * math.sin(2*math.pi*i/n)) for i in range(n)]
def rect(w, h, x=0, y=0): return [(x-w/2, y-h/2), (x+w/2, y-h/2), (x+w/2, y+h/2), (x-w/2, y+h/2)]
def suave(p, n=6):
    o = []; m = len(p)
    for i in range(m):
        a, b, c, d = (Vector(p[(i + k) % m]) for k in (-1, 0, 1, 2))
        for j in range(n): t = j / n; o.append(tuple(.5 * (2*b + (c-a)*t + (2*a - 5*b + 4*c - d)*t*t + (3*b - a - 3*c + d)*t**3)))
    return o
def mano(p, amp=.012, paso=.12):
    """Subdivide el contorno y lo hace irregular, como cortado a mano."""
    o = []; f = [(R.uniform(2, 7), R.uniform(0, 6)) for _ in range(4)]; s = 0
    for i in range(len(p)):
        a, b = Vector(p[i]), Vector(p[(i + 1) % len(p)]); L = (b - a).length
        if L < 1e-6: continue
        n = max(1, int(L / paso)); nn = Vector((-(b-a).y, (b-a).x)) / L
        for j in range(n): o.append(tuple(a + (b-a) * j / n + nn * amp * sum(math.sin(q * s + h) for q, h in f) / 2)); s += L / n
    return o
def rasgado(w, h, amp=.05):
    p = mano(rect(w, h), .01, .045); return [(x + R.gauss(0, amp * .28), y + R.gauss(0, amp * .4)) for x, y in p]
def nube(w): return suave([(-.5*w, 0), (-.42*w, .17*w), (-.22*w, .19*w), (-.12*w, .36*w), (.12*w, .37*w), (.22*w, .22*w), (.42*w, .2*w), (.5*w, 0)][::-1])
def hoja_(l, a): return suave([(0, 0), (a, l*.35), (a*.7, l*.75), (0, l), (-a*.7, l*.75), (-a, l*.35)])
def cerro(w, h, n=5, base=-3): return [(-w/2, base)] + [(-w/2 + w*i/40, h * (.62 + .38 * math.sin(i/40*n*2+n)) * (.75 + .25*math.sin(i/40*math.pi))) for i in range(41)] + [(w/2, base)]

def vincula(o): bpy.context.scene.collection.objects.link(o); return o
def _solido(nombre, cu, color, pos, rot, padre):
    cu.fill_mode = "BOTH" if cu.dimensions == "2D" else cu.fill_mode
    t = vincula(bpy.data.objects.new("t", cu)); bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t)
    me.materials.clear(); me.materials.append(mat(color).m); me.materials.append(mat(canto(color)).m)
    me.polygons.foreach_set("use_smooth", [False] * len(me.polygons))
    for p in me.polygons: p.material_index = 0 if abs(p.normal.z) > .6 else 1
    o = vincula(bpy.data.objects.new(nombre, me)); o.location, o.rotation_euler = pos, rot
    if padre: o.parent = padre
    return o
PIE = (math.pi / 2, 0, 0)  # de pie, de frente a la cámara
def corte(lazos, color, pos=(0, 0, 0), rot=PIE, g=.035, padre=None, amp=.012, nombre="corte"):
    if not isinstance(lazos[0], list): lazos = [lazos]
    cu = bpy.data.curves.new(nombre, "CURVE"); cu.dimensions, cu.extrude = "2D", g / 2
    for L in lazos:
        L = mano(L, amp) if amp else L; s = cu.splines.new("POLY"); s.points.add(len(L) - 1); s.use_cyclic_u = True
        for q, p in zip(s.points, L): q.co = (*p, 0, 1)
    return _solido(nombre, cu, color, pos, rot, padre)
ESCONDE = []
def vacio(pos=(0, 0, 0), padre=None): o = vincula(bpy.data.objects.new("grupo", None)); o.location = pos; o.parent = padre; return o

# ---------- mallas que se doblan ----------
def rejilla(nu, nv): return [(i*(nv+1)+j, (i+1)*(nv+1)+j, (i+1)*(nv+1)+j+1, i*(nv+1)+j+1) for i in range(nu) for j in range(nv)]
def _malla(v, caras, color, g=.03, uv=None, suave_=False, renglones=False):
    me = bpy.data.meshes.new("hoja"); me.from_pydata([tuple(p) for p in v], [], caras); me.materials.append(mat(color, renglones).m)
    if uv is not None:
        L = me.uv_layers.new(); idx = [l.vertex_index for l in me.loops]; L.data.foreach_set("uv", np.array(uv)[idx].astype(np.float32).ravel())
    if suave_: me.shade_smooth()
    o = vincula(bpy.data.objects.new("hoja", me)); m = o.modifiers.new("g", "SOLIDIFY"); m.thickness, m.offset = g, 0; return o
def secuencia(fn, caras, t0, t1, color, padre=None, fin=None, previa=True, **k):
    """Una malla por pose entre t0 y t1; la última queda hasta `fin`. fn(k de 0 a 1) → vértices."""
    a, b = round(t0 * C.FPS) + 1, round(t1 * C.FPS) + 1; r = []
    for f in range(a, b + 1):
        o = _malla(fn((f - a) / (b - a)), caras, color, **k); o.parent = padre; r.append(o)
        ini = 1 if f == a and previa else f; fuera = (round(fin * C.FPS) + 1 if fin else 9999) if f == b else f + 1
        if ini > 1: o.hide_render = True; o.keyframe_insert("hide_render", frame=ini - 1)
        o.hide_render = False; o.keyframe_insert("hide_render", frame=ini); o.hide_render = True; o.keyframe_insert("hide_render", frame=fuera)
    return r

# ---------- movimiento ----------
def pop(o, t, d=.47, desde=.001, son="pop", giro=0):
    s = tuple(o.scale); anima(o, "scale", t, t + d, tuple(v * desde for v in s), s, rebote)
    if giro: z = o.rotation_euler.copy(); anima(o, "rotation_euler", t, t + d, (z[0], z[1] + giro, z[2]), tuple(z), rebote)
    if son: suena(t, son, max(-.8, min(.8, o.location[0] / 5)))
def mueve(o, t0, t1, a, b, curva=ambos, son=None): anima(o, "location", t0, t1, tuple(a), tuple(b), curva); son and suena(t0, son)
def gira(o, t0, t1, a, b, eje=1, curva=ambos, son=None): anima(o, "rotation_euler", t0, t1, a, b, curva, eje); son and suena(t0, son)
def orienta(o, claves):
    """claves: (t, nariz, arriba): dirección de +Y y +Z locales. Interpola sin torcer."""
    o.rotation_mode = "QUATERNION"; q = []
    for t, n, a in claves:
        y = Vector(n).normalized(); z = (Vector(a) - y * Vector(a).dot(y)).normalized(); x = y.cross(z); q.append((t, Matrix((x, y, z)).transposed().to_quaternion()))
    for f in range(1, DUR * C.FPS + 2):
        t = (f - 1) / C.FPS; i = max(0, min(len(q) - 2, sum(t >= k[0] for k in q) - 1)); k = ambos((t - q[i][0]) / (q[i+1][0] - q[i][0])); o.rotation_quaternion = q[i][1].slerp(q[i+1][1], k); o.keyframe_insert("rotation_quaternion", frame=f)
def oculta(o, t):
    f = round(t * C.FPS) + 1; o.hide_render = False; o.keyframe_insert("hide_render", frame=f - 1); o.hide_render = True; o.keyframe_insert("hide_render", frame=f)
def tiembla(objs, amp=.7):
    for o in objs:
        for f in range(1, DUR * C.FPS + 1, 3):
            o.delta_rotation_euler = [math.radians(R.uniform(-amp, amp)) * w for w in (.3, 1, .3)]
            for g in (f, f + 2): o.keyframe_insert("delta_rotation_euler", frame=g)

# ---------- títulos, telón y luz ----------
def _letra(ch, tam, color, pos, padre):
    cu = bpy.data.curves.new("l", "FONT"); cu.body, cu.font, cu.size, cu.extrude, cu.resolution_u = ch, FUENTE, tam, .02, 6
    return _solido("letra", cu, color, pos, (0, 0, 0), padre)
_av = None
def ancho(txt, tam):
    global _av
    if _av is None: _av = json.loads((pathlib.Path("D:/LEADMOTION/renders3d/avances.json")).read_text())
    return [_av.get(c, .6) * tam * .8 for c in txt]
def titulo(lineas, t0, t1, tira=BLANCO, tinta=NEGRO, y=3.05):
    tam = min(.74, 3.7 / max(sum(ancho(l, 1)) for l in lineas))
    for i, l in enumerate(lineas):
        w = sum(ancho(l, tam)); yy = y - i * tam * 1.42; g = vacio((-2.05, yy, -12), CAM); g.rotation_euler = (0, 0, math.radians((1.3, -1.1)[i % 2]))
        s = corte([rasgado(w + .42, tam * 1.3)], tira, (w / 2 + .06, tam * .34, -.07), (0, 0, 0), .02, g, 0); s.visible_shadow = False
        a = t0 + i * .13; aparece(s, a); anima(s, "scale", a, a + .33, (.001, 1, 1), (1, 1, 1), sal); suena(a, "rasga", -.2)
        x = .06
        for j, (c, av) in enumerate(zip(l, ancho(l, tam))):
            if c != " ": o = _letra(c, tam, tinta, (x, 0, 0), g); o.rotation_euler = (0, 0, math.radians(R.uniform(-2.2, 2.2))); pop(o, a + .12 + j * .022, .33, son=None)
            x += av
        if t1: mueve(g, t1, t1 + .33, g.location, g.location + Vector((-6, .4, 0)), lambda v: v * v); i == 0 and suena(t1, "aire")
def logo(padre, esc, color, bola, play):
    svg = (AQUI.parent / "branding/logotipo.svg").read_text(encoding="utf8")
    for i, d in enumerate(re.findall(r'<path[^>]*? d="([^"]+)"', svg)):
        lz, cur, p = [], [], (0, 0); tk = re.findall(r"[MHVLQZ]|-?\d+\.?\d*", d); k = 0; op = ""
        while k < len(tk):
            if tk[k].isalpha(): op = tk[k]; k += 1
            if op == "Z": lz.append([q for i_, q in enumerate(cur) if math.dist(q, cur[i_-1]) > .05]); cur = []; continue
            n = {"M": 2, "L": 2, "H": 1, "V": 1, "Q": 4}[op]; v = [float(q) for q in tk[k:k+n]]; k += n
            if op == "Q": cur += [tuple((1-s)**2*a + 2*s*(1-s)*b + s*s*c for a, b, c in zip(p, v[:2], v[2:])) for s in (.2, .4, .6, .8, 1)]; p = tuple(v[2:])
            else: p = (v[0], p[1]) if op == "H" else (p[0], v[0]) if op == "V" else tuple(v); cur.append(p)
        lz = [[((x - 297) * .05, (62 - y) * .05) for x, y in L] for L in lz if len(L) > 2]
        caja = lambda L: (min(p[0] for p in L), max(p[0] for p in L), min(p[1] for p in L), max(p[1] for p in L)); k_ = esc / .05
        if i: corte(lz, (bola, play)[i - 1], (0, 0, .035 + .02 * i), (0, 0, 0), .4, padre, 0).scale = (k_,) * 3; continue
        gr = []  # letras: mismo tipo y peso, en la posición exacta del logotipo
        for b in sorted(caja(L) for L in lz):
            if gr and b[0] < gr[-1][1]: g = gr[-1]; g[1], g[2], g[3] = max(g[1], b[1]), min(g[2], b[2]), max(g[3], b[3])
            else: gr.append(list(b))
        for ch, b in zip("LeadMtion", gr, strict=True):
            cu = bpy.data.curves.new("l", "FONT"); cu.body, cu.font, cu.size, cu.extrude = ch, bpy.data.fonts.load("D:/LEADMOTION/renders3d/sora700.ttf", check_existing=True), 5, .2
            o = _solido("logo", cu, color, (0, 0, 0), (0, 0, 0), padre); q = [v.co for v in o.data.vertices]; e = (b[3] - b[2]) / (max(v.y for v in q) - min(v.y for v in q)) * k_
            o.scale = (e, e, k_); o.location = (b[0]*k_ - min(v.x for v in q)*e, b[2]*k_ - min(v.y for v in q)*e, .035)
def telon(color=LIMA):
    for ini in (True, False):
        g = vacio((0, 0, -9), CAM); h = corte([rasgado(4.9, 8, .09)], color, (0, 0, 0), (0, 0, 0), .03, g, 0); h.visible_shadow = False; h = corte(rect(4.74, 7.8), color, (0, 0, -.012), (0, 0, 0), .03, g, 0); h.visible_shadow = False; logo(g, .0046, NEGRO, NEGRO, LIMA)
        if ini: mueve(g, .07, .53, (0, 0, -9), (.5, 8.6, -9), lambda x: x * x * (3 - 2*x)); gira(g, .07, .53, 0, .12, 2); [oculta(o, .6) for o in g.children]; suena(0, "hoja")
        else: [aparece(o, 10.4) for o in g.children]; mueve(g, 10.4, 10.87, (-.4, -8.4, -9), (0, 0, -9), sal); gira(g, 10.4, 10.87, .1, 0, 2, sal); suena(10.35, "hoja"); suena(10.8, "golpe")
def inicia(claves, fondo, fuerza=.75, sol=3.4, dir_sol=(-5, -9, 11), muestras=40, lente=50):
    global CAM, FUENTE
    s = C.iniciar(DUR, muestras=muestras); s.render.use_motion_blur = False; s.view_settings.view_transform = "Standard"; s.view_settings.look = "None"; s.view_settings.exposure = -.1; s.cycles.max_bounces = 5
    FUENTE = bpy.data.fonts.load("D:/LEADMOTION/renders3d/sora800.ttf"); C.mundo(lin(fondo), (1, .98, .95), fuerza)
    luz("sol", "SUN", dir_sol, sol, (1, .95, .87), math.radians(5), (0, 0, 1)); CAM = camara(s, claves, lente); return s
def termina(s, nombre, temblor=()):
    telon(); tiembla(temblor); [aparece(h, t) for o, t in ESCONDE for h in (o, *o.children_recursive)]; b = pathlib.Path("D:/LEADMOTION/renders3d") / nombre; b.mkdir(parents=True, exist_ok=True); (b / "eventos.json").write_text(json.dumps(sorted(EV))); C.salir(s, nombre)
