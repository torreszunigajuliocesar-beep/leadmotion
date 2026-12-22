"""Una sala, tres propuestas: se amuebla pieza por pieza y un barrido de luz cambia toda la paleta."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
from comun import *
import random
DUR = 17; s = iniciar(DUR, muestras=80); R = random.Random(2)
# --- materiales con tres paletas y barrido luminoso
barridos = []
def paleta(nombre, A, B, C, rug=.6, tipo="lisa", eje=0, metal=0):
    M = material(nombre, A, rug, metal, brillo=.35 if tipo == "tela" else 0); g = M.nodo("ShaderNodeNewGeometry"); dot = M.nodo("ShaderNodeVectorMath", operation="DOT_PRODUCT"); dot.inputs[1].default_value = (.72, -.36, .34); M.une(g.outputs["Position"], dot.inputs[0])
    act = None; emi = None
    for i, col in enumerate((B, C)):
        th = M.nodo("ShaderNodeValue"); barridos.append((i, th.outputs[0])); d = M.nodo("ShaderNodeMath", operation="SUBTRACT"); M.une(th.outputs[0], d.inputs[0]); M.une(dot.outputs["Value"], d.inputs[1])
        f = M.nodo("ShaderNodeMapRange"); f.inputs[1].default_value, f.inputs[2].default_value = 0, .06; M.une(d.outputs[0], f.inputs[0])
        mx = M.nodo("ShaderNodeMix", data_type="RGBA"); M.une(f.outputs[0], mx.inputs[0]); mx.inputs[7].default_value = (*col, 1)
        if act: M.une(act, mx.inputs[6])
        else: mx.inputs[6].default_value = (*A, 1)
        act = mx.outputs[2]
        ab = M.nodo("ShaderNodeMath", operation="ABSOLUTE"); M.une(d.outputs[0], ab.inputs[0]); fr = M.nodo("ShaderNodeMapRange"); fr.inputs[1].default_value, fr.inputs[2].default_value, fr.inputs[3].default_value, fr.inputs[4].default_value = 0, .05, 5, 0; M.une(ab.outputs[0], fr.inputs[0])
        if emi: su = M.nodo("ShaderNodeMath", operation="ADD"); M.une(emi, su.inputs[0]); M.une(fr.outputs[0], su.inputs[1]); emi = su.outputs[0]
        else: emi = fr.outputs[0]
    M.b.inputs["Emission Color"].default_value = (.6, 1, .05, 1); M.une(emi, M.b.inputs["Emission Strength"])
    if tipo != "lisa":
        co = M.nodo("ShaderNodeTexCoord"); mp = M.nodo("ShaderNodeMapping"); e = [16, 16, 16]; e[eje] = 1.2; mp.inputs["Scale"].default_value = e if tipo == "madera" else (1, 1, 1)
        no = M.nodo("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = 2.6 if tipo == "madera" else 90; no.inputs["Detail"].default_value = 8; ra = M.nodo("ShaderNodeMapRange"); ra.inputs[1].default_value, ra.inputs[2].default_value = .3, .7
        ra.inputs[3].default_value, ra.inputs[4].default_value = (.55, 1.35) if tipo == "madera" else (.78, 1.15)
        M.une(co.outputs["Object"], mp.inputs[0]); M.une(mp.outputs[0], no.inputs["Vector"]); M.une(no.outputs[0], ra.inputs[0]); mu = M.nodo("ShaderNodeVectorMath", operation="SCALE"); M.une(act, mu.inputs[0]); M.une(ra.outputs[0], mu.inputs["Scale"]); act = mu.outputs[0]
        if tipo == "madera":
            oi = M.nodo("ShaderNodeObjectInfo"); m2 = M.nodo("ShaderNodeMapRange"); m2.inputs[3].default_value, m2.inputs[4].default_value = .8, 1.2; M.une(oi.outputs["Random"], m2.inputs[0]); m3 = M.nodo("ShaderNodeVectorMath", operation="SCALE"); M.une(act, m3.inputs[0]); M.une(m2.outputs[0], m3.inputs["Scale"]); act = m3.outputs[0]
        bu = M.nodo("ShaderNodeBump"); bu.inputs["Strength"].default_value = .12 if tipo == "madera" else .45; bu.inputs["Distance"].default_value = .004; M.une(no.outputs[0], bu.inputs["Height"]); M.une(bu.outputs[0], M.b.inputs["Normal"])
    M.une(act, M.b.inputs["Base Color"]); return M
muro_m = paleta("muro", (.66, .58, .47), (.055, .12, .085), (.60, .64, .67), .85); muro2 = paleta("muro2", (.74, .68, .58), (.08, .16, .115), (.70, .73, .75), .85)
sofa_m = paleta("sofa", (.62, .53, .41), (.42, .17, .05), (.045, .10, .21), .9, "tela"); buta_m = paleta("butaca", (.42, .13, .05), (.50, .42, .30), (.62, .60, .56), .9, "tela")
tapete_m = paleta("tapete", (.60, .53, .43), (.44, .37, .27), (.72, .72, .70), .98, "tela"); coj1 = paleta("coj1", (.40, .12, .05), (.05, .13, .09), (.68, .40, .08), .9, "tela"); coj2 = paleta("coj2", (.74, .70, .62), (.62, .44, .16), (.74, .75, .76), .9, "tela")
piso_m = paleta("piso", (.40, .24, .125), (.22, .115, .055), (.55, .41, .27), .4, "madera", 0); nogal = paleta("nogal", (.24, .115, .05), (.11, .05, .025), (.46, .31, .18), .45, "madera", 2); nogalx = paleta("nogalx", (.24, .115, .05), (.11, .05, .025), (.46, .31, .18), .45, "madera", 0)
metalm = paleta("metal", (.03, .03, .032), (.72, .48, .18), (.03, .03, .032), .3, metal=.95); piedra = paleta("piedra", (.72, .68, .62), (.05, .055, .055), (.80, .79, .77), .22); arte = paleta("arte", (.70, .30, .12), (.70, .50, .18), (.07, .16, .32), .8); arte2 = paleta("arte2", (.80, .74, .64), (.07, .14, .10), (.82, .82, .80), .8)
for i, ent in barridos: t = (6.6, 9.4)[i]; anima_valor(ent, t, t + 1.5, -3.6, 4.2, lambda x: x * x * (3 - 2 * x))
blanco = material("blanco", (.8, .78, .75), .6); canto = material("canto", (.045, .045, .05), .6); hoja = material("hoja", (.05, .14, .035), .35); hoja.b.inputs["Subsurface Weight"].default_value = .1; tallo = material("tallo", (.16, .10, .05), .8); tierra = material("tierra", (.03, .02, .012), .95)
bulbo = material("bulbo", (1, .74, .45), emis=0); led = material("led", (1, .66, .34), emis=0); vid = vidrio(); cortina = material("cortina", (.85, .82, .77), .9, trans=0); cortina.b.inputs["Subsurface Weight"].default_value = .6; cortina.b.inputs["Subsurface Radius"].default_value = (.3, .3, .3)
libros = [material(f"l{i}", c, .7) for i, c in enumerate([(.55, .13, .06), (.75, .68, .56), (.06, .12, .16), (.62, .42, .12), (.12, .16, .10), (.8, .78, .74)])]
# --- movimiento
def cae(L, t, dz=2.6, d=.62):
    for i, o in enumerate(L if isinstance(L, list) else [L]):
        p = tuple(o.location); aparece(o, t); anima(o, "location", t, t + d, (p[0], p[1], p[2] + dz), p, lambda x: 1 - (1 - x) ** 3 * math.cos(x * 5.2)); anima(o, "scale", t, t + d * .7, (.6,) * 3, tuple(o.scale), sal)
def crece(o, t, eje=2, d=.7): a = [1, 1, 1]; a[eje] = .001; aparece(o, t); anima(o, "scale", t, t + d, a, (1, 1, 1))
def cojin(n, x, y, z, a, b, c, m, e=.32, rot=(0, 0, 0)):
    N, K = 56, 28; f = lambda u, p: math.copysign(abs(u) ** p, u); v = []; q = []
    for j in range(K + 1):
        ph = -math.pi/2 + math.pi*j/K
        for i in range(N): th = 2*math.pi*i/N; r = f(math.cos(ph), e); v.append((a/2*r*f(math.cos(th), e), b/2*r*f(math.sin(th), e), c/2*f(math.sin(ph), e * 1.25)))
    for j in range(K):
        for i in range(N): q.append((j*N+i, j*N+(i+1)%N, (j+1)*N+(i+1)%N, (j+1)*N+i))
    o = malla(n, v, q, m, suave=True); o.location = (x, y, z); o.rotation_euler = rot; return o
# --- cascarón
ms = material("suelo", (.36, .32, .27), .7); sm = next(x for x in ms.n if x.type == "OUTPUT_MATERIAL"); gc = ms.nodo("ShaderNodeTexCoord"); ln = ms.nodo("ShaderNodeVectorMath", operation="LENGTH"); rg = ms.nodo("ShaderNodeMapRange"); rg.interpolation_type = "SMOOTHSTEP"; rg.inputs[1].default_value, rg.inputs[2].default_value = 4.2, 9
tp = ms.nodo("ShaderNodeBsdfTransparent"); mz = ms.nodo("ShaderNodeMixShader"); ms.une(gc.outputs["Object"], ln.inputs[0]); ms.une(ln.outputs["Value"], rg.inputs[0]); ms.une(rg.outputs[0], mz.inputs[0]); ms.une(ms.b.outputs[0], mz.inputs[1]); ms.une(tp.outputs[0], mz.inputs[2]); ms.une(mz.outputs[0], sm.inputs[0])
malla("suelo", [(-30, -30, -.3), (30, -30, -.3), (30, 30, -.3), (-30, 30, -.3)], [(0, 1, 2, 3)], ms, (0, 0, -.3))
X0, X1, Y0, Y1, H = -2.6, 2.6, -2.4, 2.3, 2.85
caja("base", X0 - .16, X1, Y0, Y1 + .16, -.28, -.03, canto, .01)
crece(caja("fondo", X0 - .14, X1, Y1, Y1 + .14, -.03, H, muro_m, .006), .25, d=1); VY0, VY1, VZ0, VZ1 = -1.75, .35, .0, 2.35
iz = cajas("izq", [(X0-.14, X0, Y0, VY0, -.03, H), (X0-.14, X0, VY1, Y1, -.03, H), (X0-.14, X0, VY0, VY1, VZ1, H)], muro2, bisel=.006); crece(iz, .4, d=1)
mr = [(X0-.1, X0-.04, y, y + .045, 0, VZ1) for y in (VY0, (VY0+VY1)/2 - .02, VY1 - .045)] + [(X0-.1, X0-.04, VY0, VY1, z, z + .045) for z in (0, VZ1 - .045)]; v_ = cajas("ventana", mr, metalm, bisel=.004); crece(v_, 1.3); vv = caja("vid", X0-.075, X0-.065, VY0, VY1, .02, VZ1, vid, 0); crece(vv, 1.4)
y = Y0; i = 0
while y < Y1 - .01:
    x = X0 - R.uniform(0, 1.2)
    while x < X1 - .01:
        a, b = max(X0, x), min(X1, x + 1.5)
        if b - a > .03: o = caja("tabla", a + .0015, b - .0015, y + .0015, min(Y1, y + .156) - .0015, -.03, 0, piso_m, .0025, 1); cae(o, .5 + (a - X0) * .12 + (y - Y0) * .12 + R.uniform(0, .08), .8, .5)
        x += 1.5
    y += .157; i += 1
crece(cajas("zocalo", [(X0, X1, Y1-.018, Y1, 0, .09), (X0, X0+.018, VY1, Y1, 0, .09), (X0, X0+.018, Y0, VY0, 0, .09)], muro2, bisel=.003), 1.7, d=.4)
for k in range(30): crece(caja("lista", -1.95 + k*.085, -1.91 + k*.085, Y1-.05, Y1-.001, .09, H-.02, nogal, .003, 1), 1.8 + k * .022, d=.45)
led_o = cajas("led", [(-1.98, .62, Y1-.03, Y1-.01, H-.018, H-.004), (.615, .63, Y1-.04, Y1-.01, .09, H)], led, bisel=0); aparece(led_o, 2.3)
# --- muebles
def superd(n, a, b, z0, z1, m, cx, cy, bis=.02):
    P = [(math.cos(2*math.pi*i/96), math.sin(2*math.pi*i/96)) for i in range(96)]; f = lambda u: math.copysign(abs(u) ** .55, u); v = [(cx + a*f(p), cy + b*f(q), z) for z in (z0, z1) for p, q in P]; c = [tuple(range(95, -1, -1)), tuple(range(96, 192))] + [(i, (i+1)%96, 96+(i+1)%96, 96+i) for i in range(96)]
    o = malla(n, v, c, m, (cx, cy, z0), bisel=bis, seg=3); o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=.6); return o
cae(superd("tapete", 1.75, 1.2, 0, .022, tapete_m, -.15, .1, .008), 2.0, 1.2)
sofa = [cojin("asB", -.75, 1.62, .27, 2.5, .98, .26, sofa_m, .22), cojin("as1", -1.27, 1.5, .47, 1.08, .86, .24, sofa_m), cojin("as2", -.21, 1.5, .47, 1.08, .86, .24, sofa_m), cojin("re1", -1.27, 1.95, .72, 1.06, .3, .52, sofa_m, .36, (-.16, 0, 0)), cojin("re2", -.21, 1.95, .72, 1.06, .3, .52, sofa_m, .36, (-.16, 0, 0)), cojin("br1", -1.94, 1.6, .47, .26, 1.0, .5, sofa_m, .3), cojin("br2", .46, 1.6, .47, .26, 1.0, .5, sofa_m, .3)]
for x in (-1.9, .4):
    for y in (1.22, 2.0): sofa.append(torno("pata", [(0, 0), (.02, 0), (.028, .16), (0, .16)], metalm, 24, (x, y, 0)))
cae(sofa, 2.5)
for o, t in ((cojin("c1", -1.6, 1.68, .76, .46, .17, .46, coj1, .5, (-.35, .1, .25)), 3.0), (cojin("c2", -1.22, 1.62, .72, .4, .16, .4, coj2, .5, (-.42, -.12, -.1)), 3.1), (cojin("c3", .1, 1.66, .75, .44, .17, .44, coj1, .5, (-.36, -.08, -.28)), 3.2)): cae(o, t, 1.8)
mesa = [torno("m1", [(0, .36), (.44, .36), (.455, .37), (.455, .385), (.44, .395), (0, .395)], piedra, 96, (-.55, .25, 0)), torno("p1", [(0, .022), (.2, .022), (.2, .04), (.045, .06), (.045, .36), (0, .36)], metalm, 64, (-.55, .25, 0)), torno("m2", [(0, .46), (.29, .46), (.3, .47), (.3, .485), (.29, .495), (0, .495)], nogalx, 96, (.02, -.12, 0)), torno("p2", [(0, .022), (.15, .022), (.15, .04), (.03, .055), (.03, .46), (0, .46)], metalm, 64, (.02, -.12, 0))]; cae(mesa, 3.0)
cae([caja("lb1", -.74, -.42, .16, .4, .395, .425, libros[1], .004), caja("lb2", -.71, -.45, .19, .39, .425, .45, libros[0], .004), torno("taza", [(0, .495), (.04, .495), (.05, .52), (.05, .585), (.044, .585), (.044, .52), (0, .51)], blanco, 48, (.06, -.16, 0)), torno("florero", [(0, .395), (.055, .395), (.085, .45), (.075, .53), (.03, .6), (.038, .64), (.028, .64), (.02, .6), (0, .58)], piedra, 64, (-.33, .4, 0))], 3.6, 1.2)
bx, by = 1.35, .15; buta = [cojin("b1", 0, 0, .40, .78, .76, .2, buta_m, .34), cojin("b2", 0, .33, .68, .8, .2, .66, buta_m, .42, (-.2, 0, 0)), cojin("b3", -.4, .02, .5, .15, .74, .34, buta_m, .45), cojin("b4", .4, .02, .5, .15, .74, .34, buta_m, .45), cojin("b5", 0, .12, .56, .38, .15, .34, coj2, .5, (-.3, 0, .1)), cojin("b6", 0, 0, .27, .8, .8, .12, buta_m, .25)] + [torno("pb", [(0, 0), (.014, 0), (.024, .24), (0, .24)], nogal, 24, (x, y, 0)) for x in (-.32, .32) for y in (-.3, .3)]
rz = -.95
for o in buta: x, y, z = o.location; o.location = (bx + x*math.cos(rz) - y*math.sin(rz), by + x*math.sin(rz) + y*math.cos(rz), z); o.rotation_mode = "QUATERNION"; o.rotation_quaternion = __import__("mathutils").Quaternion((0, 0, 1), rz) @ o.rotation_euler.to_quaternion()
cae(buta, 3.5)
# librero
ex0, ex1, yb = 1.15, 2.5, Y1 - .32; est = cajas("est", [(ex0, ex0+.03, yb, Y1-.01, 0, 2.1), (ex1-.03, ex1, yb, Y1-.01, 0, 2.1)] + [(ex0, ex1, yb, Y1-.01, z, z+.03) for z in (.06, .52, .92, 1.32, 1.7, 2.07)], nogalx, bisel=.003); cae(est, 3.9, 2)
cae(caja("puertas", ex0+.035, ex1-.035, yb-.01, yb+.01, .095, .515, nogal, .004), 3.95, 2)
k = 0
for z in (.55, .95, 1.35, 1.73):
    x = ex0 + .06 + R.uniform(0, .1); fin = ex0 + R.uniform(.55, 1.0)
    while x < fin: w, h = R.uniform(.025, .055), R.uniform(.2, .29); cae(caja("libro", x, x+w, yb+.05, yb+.05+R.uniform(.15, .2), z, z+h, R.choice(libros), .003, 1), 4.3 + k*.018, .5, .4); x += w + .002; k += 1
    if fin < ex0 + 1.05: cae(torno("jarron", [(0, z), (.05, z), (.09, z+.08), (.06, z+.17), (.03, z+.2), (.04, z+.22), (0, z+.21)], R.choice([piedra, metalm, coj1]), 48, (ex1 - .16, yb + .15, 0)), 4.5 + k*.01, .5, .4)
# planta
px, py = -2.15, .95; cae([torno("maceta", [(0, 0), (.15, 0), (.2, .34), (.185, .35), (.17, .31), (0, .31)], piedra, 72, (px, py, 0)), torno("t", [(0, .305), (.17, .305)], tierra, 48, (px, py, 0))], 4.1)
def hojas():
    v, c = [], []; vt, ct = [], []
    for k in range(26):
        a = k * 2.4 + R.uniform(-.3, .3); z0 = .55 + k * .046; L = R.uniform(.24, .34) * (1.1 - k*.012); W = L * .34; el = .25 + k * .035; d = Vector((math.cos(a), math.sin(a), 0)); w = Vector((-math.sin(a), math.cos(a), 0)); base = Vector((.03*math.sin(k), .03*math.cos(k*1.3), z0)); n = len(v)
        for i in range(9):
            u = i/8; an = el - u * 1.1; p = base + d * (.06 + L*u*math.cos(el*.6)) + Vector((0, 0, L*(math.sin(el)*u - .55*u*u))); g = W * math.sin(math.pi * min(1, u*.92 + .06)) ** .7
            for q in (-1, -.5, 0, .5, 1): v.append(tuple(p + w*g*q + Vector((0, 0, abs(q)*g*.28 + .008*math.sin(u*26)*abs(q)))))
        for i in range(8):
            for j in range(4): c.append((n+i*5+j, n+i*5+j+1, n+i*5+j+6, n+i*5+j+5))
    return v, c
hv, hc = hojas(); hj = malla("hojas", hv, hc, hoja, suave=True); hj.location = (px, py, .1); aparece(hj, 4.3); anima(hj, "scale", 4.3, 5.2, (.001,)*3, (1,)*3, rebote); tl = torno("tallo", [(0, .2), (.016, .2), (.011, 1.65), (0, 1.66)], tallo, 16, (px, py, .1)); crece(tl, 4.25)
# lámpara de arco, colgante, cuadros, cortina
la = [torno("lbase", [(0, 0), (.17, 0), (.17, .035), (0, .04)], piedra, 72, (.86, 2.05, 0))]; n = 60; v, c = [], []
for i in range(n + 1):
    u = i / n; p = Vector((.86 - .0 * u, 2.05, 0)) + (Vector((0, 0, 2.1 * min(1, u * 1.7))) if u < .5 else Vector((-(1 - math.cos((u-.5)*2*math.pi*.52)) * .55, -(1 - math.cos((u-.5)*2*math.pi*.52)) * .55, 2.1*.85 + .42*math.sin((u-.5)*2*math.pi*.52)))); v += [tuple(p + Vector((.012*math.cos(a), .012*math.sin(a), 0 if u < .5 else .006*math.sin(a)))) for a in [2*math.pi*k/12 for k in range(12)]]
for i in range(n): c += [(i*12+j, i*12+(j+1)%12, (i+1)*12+(j+1)%12, (i+1)*12+j) for j in range(12)]
la.append(malla("arco", v, c, metalm, suave=True)); pf = Vector(v[-1]); la += [torno("pantalla", [(.03, 0), (.10, -.03), (.19, -.14), (.2, -.17), (.192, -.17), (.095, -.04), (.03, -.012)], metalm, 72, tuple(pf)), torno("foco", [(0, -.05), (.05, -.07), (.065, -.115), (.04, -.155), (0, -.165)], bulbo, 48, tuple(pf))]; cae(la, 4.5)
for (x, z, w, h, m) in ((-1.3, 1.62, .62, .82, arte), (-.42, 1.62, .62, .82, arte2)):
    cae([cajas("marco", [(x-w/2, x+w/2, Y1-.085, Y1-.05, z-h/2, z-h/2+.022), (x-w/2, x+w/2, Y1-.085, Y1-.05, z+h/2-.022, z+h/2), (x-w/2, x-w/2+.022, Y1-.085, Y1-.05, z-h/2, z+h/2), (x+w/2-.022, x+w/2, Y1-.085, Y1-.05, z-h/2, z+h/2)], metalm, bisel=.002), caja("lienzo", x-w/2+.02, x+w/2-.02, Y1-.07, Y1-.052, z-h/2+.02, z+h/2-.02, blanco, 0)], 4.8, .9)
    for k, (r_, dx, dz, mm) in enumerate(((.17, -.03, .1, m), (.12, .08, -.12, coj1 if m is arte2 else arte2))): d = torno("disco", [(0, 0), (r_, 0), (r_, .004), (0, .004)], mm, 72, (x+dx, Y1-.072-k*.003, z+dz)); d.rotation_euler.x = math.pi/2; cae(d, 4.85, .9)
for (y0, y1) in ((VY0-.12, VY0+.42), (VY1-.42, VY1+.12)):
    v = [(X0+.07+.03*math.sin(u*2*math.pi*7), y0+(y1-y0)*u, z) for z in (0.01, 1.3, 2.5) for u in [i/140 for i in range(141)]]; o = malla("cortina", v, [(j*141+i, j*141+i+1, (j+1)*141+i+1, (j+1)*141+i) for j in range(2) for i in range(140)], cortina, ((X0+.07), y0, 0), suave=True); crece(o, 4.6, 1, .8)
ri = torno("riel", [(0, 0), (.012, 0), (.012, 2.5), (0, 2.5)], metalm, 16, (X0+.07, -1.95, 2.52)); ri.rotation_euler.x = -math.pi/2; cae(ri, 4.5, .6)
# --- luz: tarde que se vuelve noche
N0, N1 = 11.9, 13.4
sol = luz("sol", "SUN", (0, 0, 5), 4.5, (1, .88, .7), math.radians(.8))
for f in range(1, s.frame_end + 2):
    t = (f-1)/FPS; k = ambos((t - N0) / (N1 - N0)); a, e = math.radians(200 - t*1.6), math.radians(36 - t*.9); d = Vector((math.cos(a)*math.cos(e), math.sin(a)*math.cos(e), math.sin(e))); sol.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); sol.keyframe_insert("rotation_euler", frame=f); sol.data.energy = 5.2*(1-k) + .05*k; sol.data.keyframe_insert("energy", frame=f)
w = mundo((.8, .76, .7), (1, .97, .92), .45, ((.50, .44, .37), (.66, .60, .52)))
anima_valor(w["fuerza"].inputs[1], N0, N1, .45, .10); anima_valor(w["luz"].inputs[6], N0, N1, (.8, .76, .7, 1), (.25, .32, .55, 1)); anima_valor(w["luz"].inputs[7], N0, N1, (1, .97, .92, 1), (.2, .28, .6, 1))
anima_valor(w["cam"].inputs[6], N0, N1, (.50, .44, .37, 1), (.012, .015, .026, 1)); anima_valor(w["cam"].inputs[7], N0, N1, (.66, .60, .52, 1), (.03, .04, .075, 1)); anima_valor(ms.b.inputs["Base Color"], N0, N1, (.36, .32, .27, 1), (.05, .05, .06, 1))
cl = luz("clave", "AREA", (5, -6, 6), 260, (1, .96, .9), 4, (0, .3, .8)); anima(cl.data, "energy", N0, N1, 260, 14, ambos)
fo = luz("lfoco", "POINT", tuple(pf + Vector((0, 0, -.2))), 0, (1, .68, .38), .07); lp = luz("lled", "AREA", (-.65, Y1-.12, H-.05), 0, (1, .64, .33), 2.5, (-.65, Y1-.14, 0), .05); lu = luz("lest", "AREA", (1.82, yb-.05, 2.3), 0, (1, .68, .4), 1.2, (1.82, Y1, .9), .1); lr = luz("lrin", "POINT", (-2.2, 1.5, .5), 0, (1, .6, .3), .1); lg = luz("lamb", "AREA", (.2, -.2, 3.6), 0, (1, .72, .48), 3, (.2, .2, 0))
for l, e in ((fo, 48), (lp, 34), (lu, 12), (lr, 5), (lg, 40)): anima(l.data, "energy", N0+.3, N1, 0, e, ambos)
anima_valor(bulbo.b.inputs["Emission Strength"], N0+.3, N1, 0, 26); anima_valor(led.b.inputs["Emission Strength"], N0+.3, N1, 0, 7)
camara(s, [(0, -38, 42, 19, (0, 0, .7)), (5.6, -50, 30, 18, (0, .1, 1.05)), (9, -57, 24, 17.4, (0, .2, 1.1)), (12.5, -53, 21, 16.8, (0, .3, 1.12)), (DUR, -47, 17, 15.6, (0, .4, 1.14))], 52)
salir(s, "interiorismo", {"muro": (-2.6, 1.2, 2.4), "tela": (-.2, 1.3, .6), "madera": (.4, 2.25, 2.2), "piso": (1.6, -1.6, 0)})
