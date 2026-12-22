"""Utilidades compartidas de las escenas 3D (Blender 5.x). Todo es procedural: sin modelos ni texturas de terceros."""
import bpy, json, math, pathlib, sys
import numpy as np
from mathutils import Vector
FPS = 30
ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def iniciar(dur, ancho=1080, alto=1920, muestras=56):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.fps, s.frame_start, s.frame_end = FPS, 1, int(dur * FPS)
    s.render.resolution_x, s.render.resolution_y = ancho, alto
    s.render.engine = "CYCLES"
    pr = bpy.context.preferences.addons["cycles"].preferences
    pr.compute_device_type = "OPTIX"
    pr.get_devices()
    for d in pr.devices: d.use = d.type == "OPTIX"
    c = s.cycles
    c.device, c.samples, c.use_adaptive_sampling, c.adaptive_threshold = "GPU", muestras, True, .02
    c.use_denoising, c.denoiser, c.denoising_input_passes = True, "OPENIMAGEDENOISE", "RGB_ALBEDO_NORMAL"
    c.denoising_use_gpu = True
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces, c.transparent_max_bounces = 8, 3, 4, 6, 8
    c.caustics_reflective = c.caustics_refractive = False
    c.sample_clamp_indirect = 6
    s.render.use_persistent_data = True
    s.render.use_motion_blur, s.render.motion_blur_shutter = True, .4
    s.view_settings.view_transform, s.view_settings.look = "AgX", "AgX - Medium High Contrast"
    bpy.context.preferences.edit.keyframe_new_interpolation_type = "LINEAR"
    return s


# ---------- tiempo ----------
def sal(x): x = min(1, max(0, x)); return 1 - (1 - x) ** 4
def ambos(x): x = min(1, max(0, x)); return x * x * x * (x * (6 * x - 15) + 10)
def rebote(x):
    x = min(1, max(0, x)); c = 1.25
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2


def anima(o, prop, t0, t1, a, b, curva=sal, idx=-1):
    """Hornea a→b entre t0 y t1 (segundos), un fotograma por clave: permite desenfoque de movimiento."""
    f0, f1 = round(t0 * FPS) + 1, max(round(t0 * FPS) + 2, round(t1 * FPS) + 1)
    vec = hasattr(a, "__len__")
    for f in range(f0, f1 + 1):
        k = curva((f - f0) / (f1 - f0))
        v = [p + (q - p) * k for p, q in zip(a, b)] if vec else a + (b - a) * k
        if idx >= 0: getattr(o, prop)[idx] = v
        else: setattr(o, prop, v)
        o.keyframe_insert(prop, index=idx, frame=f)


def aparece(o, t):
    o.hide_render = True; o.keyframe_insert("hide_render", frame=1)
    o.hide_render = False; o.keyframe_insert("hide_render", frame=max(2, round(t * FPS) + 1))


def curva_suave(puntos):
    """Interpolador cúbico monótono (sin rebasar) para la cámara."""
    x = np.array([p[0] for p in puntos], float); y = np.array([p[1] for p in puntos], float)
    h = np.diff(x); d = np.diff(y) / h; m = np.zeros(len(x))
    for i in range(1, len(x) - 1):
        if d[i - 1] * d[i] > 0:
            w1, w2 = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]
            m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
    m[-1] = d[-1] * .5
    def f(t):
        t = min(max(t, x[0]), x[-1]); i = min(int(np.searchsorted(x, t, "right")) - 1, len(h) - 1)
        s = (t - x[i]) / h[i]
        return float((2*s**3-3*s*s+1)*y[i] + (s**3-2*s*s+s)*h[i]*m[i] + (3*s*s-2*s**3)*y[i+1] + (s**3-s*s)*h[i]*m[i+1])
    return f


def camara(s, claves, lente=50, fstop=None):
    """claves: (t, azimut°, elevación°, distancia, (x,y,z))"""
    cd = bpy.data.cameras.new("cam"); cd.lens, cd.sensor_fit, cd.sensor_height = lente, "VERTICAL", 36; cd.clip_end = 500
    c = bpy.data.objects.new("cam", cd); s.collection.objects.link(c); s.camera = c; c.rotation_mode = "QUATERNION"
    fs = [curva_suave([(k[0], k[i]) for k in claves]) for i in (1, 2, 3)] + [curva_suave([(k[0], k[4][i]) for k in claves]) for i in range(3)]
    if fstop: cd.dof.use_dof, cd.dof.aperture_fstop = True, fstop
    ant = None
    for f in range(1, s.frame_end + 2):
        t = (f - 1) / FPS; az, el, r = (g(t) for g in fs[:3]); az, el = math.radians(az), math.radians(el); T = Vector([g(t) for g in fs[3:]])
        c.location = T + Vector((math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el))) * r
        q = (T - c.location).to_track_quat("-Z", "Y")
        if ant and q.dot(ant) < 0: q.negate()
        ant = q.copy(); c.rotation_quaternion = q
        c.keyframe_insert("location", frame=f); c.keyframe_insert("rotation_quaternion", frame=f)
        if fstop: cd.dof.focus_distance = r; cd.dof.keyframe_insert("focus_distance", frame=f)
    return c


# ---------- materiales ----------
class Mat:
    def __init__(s, nombre):
        s.m = bpy.data.materials.new(nombre); s.m.use_nodes = True; s.t = s.m.node_tree; s.n = s.t.nodes
        s.b = next(x for x in s.n if x.type == "BSDF_PRINCIPLED")
    def nodo(s, tipo, **k):
        x = s.n.new(tipo)
        for a, v in k.items(): setattr(x, a, v)
        return x
    def une(s, a, b): s.t.links.new(a, b)


def material(nombre, color, rug=.5, metal=0, emis=0, trans=0, ior=1.45, capa=0, brillo=0, aniso=0):
    M = Mat(nombre); b = M.b.inputs
    b["Base Color"].default_value = (*color, 1); b["Roughness"].default_value = rug; b["Metallic"].default_value = metal
    b["IOR"].default_value = ior; b["Transmission Weight"].default_value = trans; b["Coat Weight"].default_value = capa
    b["Sheen Weight"].default_value = brillo; b["Anisotropic"].default_value = aniso
    if emis: b["Emission Color"].default_value = (*color, 1); b["Emission Strength"].default_value = emis
    return M


def variar(M, escala, a, b, bump=0, estira=(1, 1, 1), detalle=6, rug=None, coord="Object"):
    """Color entre a y b con ruido, más relieve opcional."""
    co = M.nodo("ShaderNodeTexCoord"); mp = M.nodo("ShaderNodeMapping"); mp.inputs["Scale"].default_value = estira
    r = M.nodo("ShaderNodeTexNoise"); r.inputs["Scale"].default_value = escala; r.inputs["Detail"].default_value = detalle; r.inputs["Roughness"].default_value = .62
    rampa = M.nodo("ShaderNodeValToRGB"); e = rampa.color_ramp.elements
    e[0].position, e[1].position = .32, .7; e[0].color, e[1].color = (*a, 1), (*b, 1)
    M.une(co.outputs[coord], mp.inputs[0]); M.une(mp.outputs[0], r.inputs["Vector"]); M.une(r.outputs[0], rampa.inputs[0]); M.une(rampa.outputs[0], M.b.inputs["Base Color"])
    if bump:
        bu = M.nodo("ShaderNodeBump"); bu.inputs["Strength"].default_value = bump; bu.inputs["Distance"].default_value = .01
        M.une(r.outputs[0], bu.inputs["Height"]); M.une(bu.outputs[0], M.b.inputs["Normal"])
    if rug:
        mr = M.nodo("ShaderNodeMapRange"); mr.inputs["To Min"].default_value, mr.inputs["To Max"].default_value = rug
        M.une(r.outputs[0], mr.inputs[0]); M.une(mr.outputs[0], M.b.inputs["Roughness"])
    return M


def madera(nombre, a, b, eje=0, rug=.45, escala=2.2):
    e = [14, 14, 14]; e[eje] = 1
    return variar(material(nombre, a, rug), escala, a, b, .12, e, 8, (rug - .1, rug + .15))


def vidrio(nombre="vidrio", tinte=(.86, .94, .95), rug=0, refl=.12):
    """Vidrio arquitectónico: deja pasar la luz (sombras transparentes) y refleja según el ángulo."""
    M = Mat(nombre); sal_ = next(x for x in M.n if x.type == "OUTPUT_MATERIAL"); M.n.remove(M.b)
    tr = M.nodo("ShaderNodeBsdfTransparent"); tr.inputs[0].default_value = (*tinte, 1)
    g = M.nodo("ShaderNodeBsdfGlossy"); g.inputs["Roughness"].default_value = rug
    lw = M.nodo("ShaderNodeLayerWeight"); lw.inputs[0].default_value = .25
    mr = M.nodo("ShaderNodeMapRange"); mr.inputs["To Min"].default_value, mr.inputs["To Max"].default_value = refl * .5, .75
    mx = M.nodo("ShaderNodeMixShader")
    M.une(lw.outputs["Fresnel"], mr.inputs[0]); M.une(mr.outputs[0], mx.inputs[0]); M.une(tr.outputs[0], mx.inputs[1]); M.une(g.outputs[0], mx.inputs[2]); M.une(mx.outputs[0], sal_.inputs[0])
    return M


# ---------- geometría ----------
def malla(nombre, v, c, mat=None, origen=(0, 0, 0), suave=False, bisel=0, seg=2, col=None):
    me = bpy.data.meshes.new(nombre); o0 = Vector(origen)
    me.from_pydata([tuple(Vector(p) - o0) for p in v], [], c); me.update()
    if suave: me.shade_smooth()
    o = bpy.data.objects.new(nombre, me); o.location = o0; bpy.context.scene.collection.objects.link(o)
    if mat: me.materials.append(mat.m)
    if bisel:
        b = o.modifiers.new("b", "BEVEL"); b.width, b.segments, b.limit_method, b.harden_normals = bisel, seg, "ANGLE", False
        me.shade_smooth() if seg > 2 else None
    return o


CAJA = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
def esquinas(x0, x1, y0, y1, z0, z1): return [(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]
def cajas(nombre, lista, mat, origen=None, bisel=.008, seg=2):
    v, c = [], []
    for L in lista:
        n = len(v); v += esquinas(*L); c += [tuple(i + n for i in q) for q in CAJA]
    if origen is None:
        a = np.array(v); origen = ((a[:,0].min()+a[:,0].max())/2, (a[:,1].min()+a[:,1].max())/2, a[:,2].min())
    return malla(nombre, v, c, mat, origen, bisel=bisel, seg=seg)
def caja(nombre, x0, x1, y0, y1, z0, z1, mat, bisel=.008, seg=2, origen=None): return cajas(nombre, [(x0, x1, y0, y1, z0, z1)], mat, origen, bisel, seg)


def torno(nombre, perfil, mat, n=96, origen=(0, 0, 0), cerrado=False):
    """Revoluciona un perfil [(r,z)] alrededor de Z."""
    v, c, m = [], [], len(perfil)
    for i in range(n):
        a = 2 * math.pi * i / n
        v += [(r * math.cos(a), r * math.sin(a), z) for r, z in perfil]
    for i in range(n):
        k = (i + 1) % n
        for j in range(m if cerrado else m - 1):
            l = (j + 1) % m; c.append((i*m+j, k*m+j, k*m+l, i*m+l))
    o = malla(nombre, v, c, mat, suave=True); o.location = origen
    o.data.set_sharp_from_angle(angle=math.radians(32)); return o


def luz(nombre, tipo, pos, energia, color=(1, 1, 1), tam=1, mira=None, tam_y=None):
    d = bpy.data.lights.new(nombre, tipo); d.energy, d.color = energia, color
    if tipo == "AREA":
        d.size = tam
        if tam_y: d.shape, d.size_y = "RECTANGLE", tam_y
    elif tipo == "SUN": d.angle = tam
    else: d.shadow_soft_size = tam
    o = bpy.data.objects.new(nombre, d); o.location = pos; bpy.context.scene.collection.objects.link(o)
    if mira is not None: o.rotation_euler = (Vector(mira) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    return o


def mundo(abajo, arriba, fuerza=1, camara_=None):
    """Degradado vertical. Devuelve los nodos para animarlos. camara_: (abajo, arriba) que ve la cámara."""
    w = bpy.data.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True; t = w.node_tree; n = t.nodes; n.clear()
    co = n.new("ShaderNodeTexCoord"); se = n.new("ShaderNodeSeparateXYZ"); mr = n.new("ShaderNodeMapRange"); mr.interpolation_type = "SMOOTHSTEP"
    mr.inputs[1].default_value, mr.inputs[2].default_value = -.12, .34
    t.links.new(co.outputs["Generated"], se.inputs[0]); t.links.new(se.outputs[2], mr.inputs[0])
    def grad(a, b):
        m = n.new("ShaderNodeMix"); m.data_type = "RGBA"; t.links.new(mr.outputs[0], m.inputs[0]); m.inputs[6].default_value, m.inputs[7].default_value = (*a, 1), (*b, 1); return m
    g1 = grad(abajo, arriba); b1 = n.new("ShaderNodeBackground"); b1.inputs[1].default_value = fuerza; t.links.new(g1.outputs[2], b1.inputs[0])
    out = n.new("ShaderNodeOutputWorld"); r = {"luz": g1, "fuerza": b1}
    if camara_:
        g2 = grad(*camara_); b2 = n.new("ShaderNodeBackground"); t.links.new(g2.outputs[2], b2.inputs[0]); lp = n.new("ShaderNodeLightPath"); mx = n.new("ShaderNodeMixShader")
        t.links.new(lp.outputs["Is Camera Ray"], mx.inputs[0]); t.links.new(b1.outputs[0], mx.inputs[1]); t.links.new(b2.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], out.inputs[0]); r["cam"] = g2
    else: t.links.new(b1.outputs[0], out.inputs[0])
    return r


def anima_valor(ent, t0, t1, a, b, curva=ambos): anima(ent, "default_value", t0, t1, a, b, curva)


# ---------- salida ----------
def rotulos(s, puntos, ruta):
    """Proyecta puntos 3D (función de t → Vector, u objeto) a coordenadas de pantalla 0..1 por fotograma."""
    from bpy_extras.object_utils import world_to_camera_view as w2c
    r = {k: [] for k in puntos}
    for f in range(1, s.frame_end + 1):
        s.frame_set(f)
        for k, p in puntos.items():
            P = p.matrix_world.translation if hasattr(p, "matrix_world") else (p() if callable(p) else Vector(p))
            q = w2c(s, s.camera, P); r[k].append([round(q.x, 4), round(1 - q.y, 4)])
    pathlib.Path(ruta).write_text(json.dumps(r))


def salir(s, nombre, puntos=None):
    base = pathlib.Path("D:/LEADMOTION/renders3d") / nombre; base.mkdir(parents=True, exist_ok=True)
    s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGB"; s.render.image_settings.compression = 15
    if ARGS and ARGS[0] == "pruebas":
        s.render.resolution_percentage = int(ARGS[2]) if len(ARGS) > 2 else 40
        for f in ARGS[1].split(","):
            s.frame_set(round(float(f) * FPS) + 1); s.render.filepath = str(base / f"p_{float(f):05.2f}.png"); bpy.ops.render.render(write_still=True)
    else:
        if puntos: rotulos(s, puntos, base / "rotulos.json")
        (base / "f").mkdir(exist_ok=True); s.render.use_overwrite = False; s.render.use_placeholder = True
        s.render.filepath = str(base / "f/f_####.png"); bpy.ops.render.render(animation=True)
