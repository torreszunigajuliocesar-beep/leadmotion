"""Reductor planetario 4:1 (sol 18, planetas 18, corona 54 fija): se desarma, se explica y vuelve a cerrar."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
from comun import *
from mathutils import Quaternion
DUR = 17; s = iniciar(DUR, muestras=72); TAU = 2 * math.pi
def cepillado(n, c, rug, esc=(40, 40, 1.2)):
    M = material(n, c, rug, 1); return variar(M, 3, tuple(x * .86 for x in c), c, .05, esc, 5, (rug - .07, rug + .1))
acero = cepillado("acero", (.62, .64, .67), .26); oscuro = material("oscuro", (.035, .038, .043), .34, .85, capa=.25); corona_m = cepillado("corona", (.20, .22, .25), .3)
lima = material("lima", (.36, .78, 0), .25, .9, capa=.5); lima.b.inputs["Emission Color"].default_value = (.45, 1, 0, 1)
bronce = cepillado("bronce", (.78, .44, .19), .27); cromo = material("cromo", (.9, .9, .92), .06, 1); laton = material("laton", (.85, .6, .25), .28, 1); negro = material("negro", (.012, .012, .014), .38, .6)

def anillo(nombre, fuera, dentro, z0, z1, mat, bisel=.014):
    n = len(fuera); v = [(*p, z) for z in (z0, z1) for L in (fuera, dentro) for p in L]; c = []
    for i in range(n):
        k = (i + 1) % n
        c += [(i, k, 2*n+k, 2*n+i), (n+k, n+i, 3*n+i, 3*n+k), (2*n+i, 2*n+k, 3*n+k, 3*n+i), (k, i, n+i, n+k)]
    o = malla(nombre, v, c, mat, suave=True); o.data.set_sharp_from_angle(angle=math.radians(28))
    if bisel: b = o.modifiers.new("b", "BEVEL"); b.width, b.segments, b.limit_method, b.angle_limit = bisel, 2, "ANGLE", math.radians(50)
    return o
inv = lambda a: math.tan(a) - a
def engrane(z, r, holgura=.004, ad=1, de=1.25):
    m = 2 * r / z; rb = r * math.cos(math.radians(20)); r0, r1 = r - de * m, r + ad * m; P = []
    psi = lambda q: math.pi / (2 * z) + inv(math.radians(20)) - (inv(math.acos(min(1, rb / q))) if q > rb else 0) - holgura / r
    R = [r0] + list(np.linspace(max(rb, r0 + .02 * m), r1, 6))
    for k in range(z):
        c = TAU * k / z; A = [(q, psi(q)) for q in R]; A[0] = (r0, min(A[1][1] + .12 / z, math.pi / z * .93))
        P += [(q, c - a) for q, a in A] + [(q, c + a) for q, a in reversed(A)]
    return P
pol = lambda P: [(q * math.cos(a), q * math.sin(a)) for q, a in P]
def circ(P, r): return [(r * math.cos(a), r * math.sin(a)) for _, a in P]
def grupo(n, *h):
    e = bpy.data.objects.new(n, None); s.collection.objects.link(e)
    for o in h: o.parent = e
    return e
def rod(n, ri, re, h, bolas, z=0):  # rodamiento de bolas
    a = torno("ext", [(re-.13*(re-ri)*2, z), (re, z), (re, z+h), (re-.13*(re-ri)*2, z+h), (re-.3*(re-ri), z+h*.62), (re-.3*(re-ri)+.03, z+h*.5), (re-.3*(re-ri), z+h*.38)], cromo, 128, cerrado=True)
    b = torno("int", [(ri, z), (ri+.26*(re-ri), z), (ri+.3*(re-ri), z+h*.38), (ri+.3*(re-ri)-.03, z+h*.5), (ri+.3*(re-ri), z+h*.62), (ri+.26*(re-ri), z+h), (ri, z+h)], cromo, 128, cerrado=True); H = [a, b]; rm = (ri + re) / 2
    H.append(torno("jaula", [(rm-.05, z+h*.3), (rm+.05, z+h*.3), (rm+.05, z+h*.7), (rm-.05, z+h*.7)], laton, 96, cerrado=True))
    for i in range(bolas):
        me = bpy.data.meshes.get("bola" + n)
        if not me:
            bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=16, radius=(re-ri)*.27); t = bpy.context.object; me = t.data; me.name = "bola" + n; me.shade_smooth(); me.materials.append(cromo.m); bpy.data.objects.remove(t)
        o = bpy.data.objects.new("bola", me); o.location = (rm*math.cos(TAU*i/bolas), rm*math.sin(TAU*i/bolas), z+h/2); s.collection.objects.link(o); H.append(o)
    return grupo(n, *H)
# --- piezas (z = posición ensamblada; el dentado ocupa -.45..+.45)
P18 = engrane(18, 1); bs = [(q, a) for q, a in P18]
sol_ = grupo("sol", anillo("solg", pol(P18), circ(P18, .2), -.45, .45, lima), torno("eje", [(0, -.6), (.36, -.6), (.36, .62), (.42, .62), (.42, .74), (.36, .74), (.36, 1.7), (.3, 1.74), (.3, 2.75), (.26, 2.8), (0, 2.8)], acero), caja("cuna", -.06, .06, .2, .37, 1.95, 2.65, negro, .02))
planetas = []
for k in range(3):
    H = [anillo("plg", pol(P18), circ(P18, .62), -.43, .43, acero), torno("alma", [(.64, -.3), (.64, .3), (.5, .3), (.5, .4), (.36, .4), (.36, -.4), (.5, -.4), (.5, -.3)], acero, cerrado=True)]
    for i in range(6):
        c = bpy.data.objects.new("x", None); a = TAU * i / 6
    planetas.append(grupo(f"planeta{k}", *H))
P54 = engrane(54, 3, -.006, 1.2, 1.0)
def borde(a, r=3.72): u = (a * 8 / TAU) % 1; u = min(u, 1 - u); return r + .26 * max(0, 1 - (u / .11) ** 2) ** .5 if u < .11 else r
corona = grupo("corona", anillo("cor", [(borde(a) * math.cos(a), borde(a) * math.sin(a)) for _, a in P54], pol(P54), -.62, .62, corona_m, .02)); corona.rotation_euler.z = math.pi / 54
for z in (-.3, 0, .3): o = torno("ranura", [(3.735, z-.05), (3.75, z-.05), (3.75, z+.05), (3.735, z+.05)], lima if z == 0 else negro, 160, cerrado=True); o.parent = corona
pins = [torno("perno", [(0, -.75), (.34, -.75), (.34, .5), (.30, .54), (.12, .54), (.10, .5), (0, .5)], cromo, 64, (2*math.cos(TAU*k/3), 2*math.sin(TAU*k/3), 0)) for k in range(3)]
def tri(a): u = ((a + math.pi/3) % (TAU/3)) - math.pi/3; return 2.62 - .62 * (abs(u) / (math.pi/3)) ** 1.6
Nc = [(0, TAU * i / 240) for i in range(240)]
porta = grupo("porta", anillo("placa", [(tri(a) * math.cos(a), tri(a) * math.sin(a)) for _, a in Nc], circ(Nc, .42), -.98, -.62, bronce, .04), torno("salida", [(.42, -.75), (.95, -.75), (.95, -1.3), (.78, -1.34), (.78, -2.6), (.72, -2.66), (.3, -2.66), (.3, -.75)], acero, cerrado=True), caja("cunas", -.11, .11, .5, .82, -2.5, -1.75, negro, .02), *pins)
for k in range(3):
    a = TAU * (k + .5) / 3; o = torno("alivio", [(.0, -.612), (.26, -.612), (.3, -.606), (.34, -.612)], negro, 48, (1.35*math.cos(a), 1.35*math.sin(a), 0)); o.parent = porta
rod_s = rod("rod_s", .38, .92, .34, 9, .86); rod_i = rod("rod_i", .97, 1.62, .4, 14, -1.5)
def tapa(n, inf):
    q = -1 if inf else 1; ri = 1.64 if inf else .94; h = 1.62 if inf else 1.3
    pf = [(ri, .8*q), (3.0, .8*q), (3.0, .62*q), (3.72, .62*q), (3.72, .95*q), (3.6, 1.05*q), (ri + 1.0, 1.12*q), (ri + .55, h*q), (ri + .08, h*q), (ri, (h-.06)*q)]
    H = [torno(n, pf if not inf else pf[::-1], oscuro, 160, cerrado=True)]
    for i in range(8):
        a = TAU * i / 8; b = torno("oreja", [(0, .62*q), (.27, .62*q), (.27, .92*q), (.24, .96*q), (0, .96*q)][::q], oscuro, 48, (3.66*math.cos(a), 3.66*math.sin(a), 0)); H.append(b)
        c = caja("nervio", ri + .4, 3.45, -.05, .05, *sorted((.9*q, 1.2*q)), oscuro, .03, 3); c.rotation_euler.z = a + TAU/16; c.location = (0, 0, c.location.z)
        c.data.transform(__import__("mathutils").Matrix.Translation(((ri + .4 + 3.45) / 2, 0, 0))); H.append(c)
    H.append(torno("aro", [(ri + .16, h*q), (ri + .24, (h + .015)*q), (ri + .32, h*q)], lima, 128)); return grupo(n, *H)
t_s, t_i = tapa("tapa_s", 0), tapa("tapa_i", 1)
def tornillo():
    H = [torno("vastago", [(0, -.75), (.11, -.75), (.13, -.7), (.13, .96)] , cromo, 32)]
    hexa = lambda a: .13 * math.cos(math.pi/6) / math.cos((a % (math.pi/3)) - math.pi/6); A = [(0, TAU*i/72) for i in range(72)]
    H.append(anillo("cab", circ(A, .23), [(hexa(a)*math.cos(a), hexa(a)*math.sin(a)) for _, a in A], .96, 1.2, negro, .02)); H.append(torno("f", [(0, 1.02), (.15, 1.02)], negro, 24)); return H
tor = []
for i in range(8): g = grupo(f"tor{i}", *tornillo()); a = TAU*i/8; g.location = (3.66*math.cos(a), 3.66*math.sin(a), 0); tor.append(g)
# --- giro: la corona está fija; sol = 4 × portaplanetas
TH = curva_suave([(0, 0), (2.5, .5), (8, 1.5), (10, 2.0), (13.6, 4.1), (DUR, 5.6)])
# --- explosión: k(t) por pieza
def viaje(o, z, t0, t1, t2, t3):
    x, y, _ = o.location
    anima(o, "location", t0, t1, (x, y, 0), (x, y, z), ambos); anima(o, "location", t2, t3, (x, y, z), (x, y, 0), ambos)
def lejos(o, z, t0, t1, t2, t3):
    x, y, _ = o.location; anima(o, 'location', t0, t1, (x, y, 0), (x, y, z), ambos); anima(o, 'location', 7.6, 8.9, (x, y, z), (x, y, z + 34), lambda k: k * k * k); anima(o, 'location', t2, t3, (x, y, 26), (x, y, 0), sal)
for i, g in enumerate(tor):
    lejos(g, 10.6, 2.3 + i*.05, 3.7 + i*.05, 13.3 + i*.05, 14.6 + i*.05)
    anima(g, "rotation_euler", 2.3 + i*.05, 3.5 + i*.05, (0,0,0), (0,0,9), ambos); anima(g, "rotation_euler", 13.2 + i*.05, 14.5 + i*.05, (0,0,9), (0,0,0), ambos)
lejos(t_s, 8.3, 2.7, 4.3, 12.9, 14.2); viaje(rod_s, 6.4, 3.0, 4.5, 8.2, 9.7); viaje(sol_, 3.5, 3.2, 4.7, 8.0, 9.4)
def zplan(t): return 2.1 * (ambos((t - 3.4) / 1.4) - ambos((t - 7.8) / 1.5))
viaje(porta, -2.1, 3.4, 4.8, 7.8, 9.2); viaje(rod_i, -3.7, 3.5, 5.0, 7.8, 9.2); viaje(t_i, -5.6, 3.6, 5.2, 7.7, 9.1)
for f in range(1, s.frame_end + 2):
    t = (f - 1) / FPS; th = TH(t); 
    for o, a in ((sol_, 4 * th), (porta, th), (rod_s, 2 * th), (rod_i, .5 * th)): o.rotation_euler.z = a; o.keyframe_insert("rotation_euler", index=2, frame=f)
    for k, o in enumerate(planetas):
        q = th + TAU * k / 3; o.location = (2*math.cos(q), 2*math.sin(q), zplan(t)); o.rotation_euler.z = 2*q - 4*th + math.pi - math.pi/18
        o.keyframe_insert("location", frame=f); o.keyframe_insert("rotation_euler", index=2, frame=f)
es = lima.b.inputs["Emission Strength"]; anima_valor(es, 9.4, 10.2, 0, .55); anima_valor(es, 12.8, 13.8, .55, 0)
# --- estudio
mundo((.03, .034, .04), (.16, .19, .23), .9, ((.022, .026, .032), (.10, .12, .145)))
luz("izq", "AREA", (-13, -5, 5), 2900, (.86, .93, 1), 3, (0, 0, 0), 14); luz("der", "AREA", (12, -7, 3), 1900, (1, .93, .84), 2.2, (0, 0, 0), 13); luz("cenital", "AREA", (1, -3, 15), 2100, (1, 1, 1), 7, (0, 0, 0), 4)
luz("contra", "AREA", (4, 13, 6), 2100, (.72, 1, .35), 3, (0, 0, 0), 12); luz("contra2", "AREA", (-9, 11, -4), 1100, (.5, .7, 1), 3, (0, 0, 0), 10); luz("relleno", "AREA", (0, -14, -7), 700, (.8, .88, 1), 8, (0, 0, 0))
camara(s, [(0, -118, 16, 31, (0, 0, .5)), (2.4, -96, 20, 32, (0, 0, .5)), (5.4, -70, 14, 50, (0, 0, 2.1)), (7.8, -56, 17, 49, (0, 0, 1.8)), (10.4, -72, 56, 33, (0, 0, .3)), (12.7, -98, 68, 31, (0, 0, .2)), (14.8, -116, 27, 32, (0, 0, .5)), (DUR, -124, 20, 31, (0, 0, .5))], 70)
def en(o, d): return lambda: o.matrix_world.translation + Vector(d)
def planeta_label(): m = max(planetas, key=lambda o: (o.matrix_world.translation - s.camera.location).cross(Vector((0, 0, 1))).normalized().dot(Vector((0,0,0))) if False else 0); return Vector((0, 0, zplan((s.frame_current - 1) / FPS)))
if __name__ == "__main__":
    salir(s, "ingenieria", {"tapa": en(t_s, (0, 0, 1)), "rodamiento": en(rod_s, (0, 0, 1)), "sol": en(sol_, (0, 0, 0)), "planetas": planeta_label, "corona": (0, 0, 0), "porta": en(porta, (0, 0, -.8)), "base": en(t_i, (0, 0, -1)), "der": lambda: s.camera.matrix_world.to_quaternion() @ Vector((3.9, 0, 0))})
