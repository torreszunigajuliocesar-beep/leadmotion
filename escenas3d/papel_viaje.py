"""Un libro se abre y levanta un destino entero. Para agencias de viajes y hoteles."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
from papel import *
s = inicia([(0, -90, 48, 17, (0, 0, .2)), (2.2, -90, 40, 20.8, (0, 0, 1.3)), (6, -97, 27, 21, (0, 0, 2.2)), (10.5, -82, 21, 20.4, (0, 0, 2.3)), (12, -82, 21, 20.4, (0, 0, 2.3))], "#F7B7A3", .8)
T = []; an = math.radians
corte(rect(60, 60), "#F29F86", (0, 0, -.12), (0, 0, 0), .05); corte(rect(60, 40), "#F4AE97", (0, 14, 0), g=.05)
for i in range(26): corte(circ(.2), "#F7C3B1", (R.uniform(-8, 8), R.uniform(-6, 8), -.07), (0, 0, 0), .02)
Wp, Dp = 3.35, 4.6  # página y profundidad del libro
der = vacio((0, 0, .02)); corte(rect(Wp + .15, Dp + .25, (Wp+.15)/2, 0), "#1F5F8B", (0, 0, -.03), (0, 0, 0), .07, der)
for i in range(4): corte(rect(Wp, Dp, Wp/2, 0), ("#EFE6D2", "#F7F3EA")[i % 2], (-.0, 0, .03 + .035*i), (0, 0, 0), .03, der, .006)
tapa = vacio((0, 0, .22)); corte(rect(Wp + .15, Dp + .25, -(Wp+.15)/2, 0), "#1F5F8B", (0, 0, -.23), (0, 0, 0), .07, tapa)
for i in range(4): corte(rect(Wp, Dp, -Wp/2, 0), ("#EFE6D2", "#F7F3EA")[i % 2], (0, 0, -.17 + .035*i), (0, 0, 0), .03, tapa, .006)
corte(circ(1.0, -Wp/2, .3), "#FFC83D", (0, 0, -.29), (0, 0, 0), .04, tapa); corte([(x*.55 - Wp/2, y*.55 + .3) for x, y in ((-1.2, -.1), (1.3, .75), (.35, -1.05), (.05, -.3))], "#F7F3EA", (0, 0, -.33), (0, 0, 0), .03, tapa); corte(rect(1.9, .16, -Wp/2, -1.35), "#F7F3EA", (0, 0, -.29), (0, 0, 0), .03, tapa)
libro = vacio(); der.parent = tapa.parent = libro; gira(tapa, 1.35, 2.5, an(179), 0, 1, ambos); mueve(libro, 1.35, 2.5, (-Wp/2, 0, 0), (0, 0, 0)); suena(1.35, "hoja"); suena(1.8, "dobla"); suena(2.4, "golpe")
def alza(o, t, d=.6, son="dobla"): ESCONDE.append((o, t)); anima(o, "rotation_euler", t, t + d, 0, an(90), rebote, 0); T.append(o); son and suena(t, son, max(-.8, min(.8, o.location[0]/4)))
def dentro(L, x0=-3.3, x1=3.3): return [(min(x1, max(x0, x)), y) for x, y in L]
z0 = .2
o = corte([(-3.2, 0)] + [(3.2*math.cos(a), 3.6*math.sin(a)) for a in np.linspace(math.pi, 0, 30)] + [(3.2, 0)], "#8EC9E8", (0, 2.15, z0), (0, 0, 0)); alza(o, 2.5, .8)
o = corte(circ(.75, 1.25, 2.35), "#FFC83D", (0, 2.0, z0), (0, 0, 0)); alza(o, 2.7, .75)
for k, (x, w, h, c, n) in enumerate(((-1.3, 3.2, 3.0, "#7A6BB0", "#F7F3EA"), (.9, 2.9, 2.3, "#5B4E96", "#F7F3EA"))):
    y = 1.55 - .3*k; o = corte([(x - w/2, 0), (x - .12, h), (x + .14, h - .05), (x + w/2, 0)], c, (0, y, z0), (0, 0, 0)); alza(o, 2.95 + .2*k)
    corte([(x - w*.115, h*.77), (x - .12, h), (x + .14, h - .05), (x + w*.125, h*.76), (x + .12, h*.69), (x, h*.79), (x - .14, h*.67)], n, (0, 0, .035), (0, 0, 0), .02, o)
def ola(h, f): return [(-3.2, 0)] + [(-3.2 + 6.4*i/60, h + .13*abs(math.sin(i/60*math.pi*f))) for i in range(61)] + [(3.2, 0)]
for k, (y, h, c) in enumerate(((.75, .78, "#2E86B8"), (.2, .56, "#3FA3CF"), (-.35, .36, "#79C6E0"))):
    o = corte(ola(h, 7 + k), c, (0, y, z0), (0, 0, 0)); alza(o, 3.35 + .16*k)
    for q in range(6): mueve(o, 4.2 + q, 5.2 + q, (.1*(-1)**(q+k), y, z0), (-.1*(-1)**(q+k), y, z0))
b = vacio((-2.4, .48, z0 + .72)); ca = corte([(-.62, .26), (-.42, -.1), (.42, -.1), (.66, .26)], "#D8432B", padre=b); ve = corte([(.03, .34), (.03, 1.45), (.72, .36)], "#F7F3EA", padre=b); v2 = corte([(-.05, .34), (-.05, 1.25), (-.5, .36)], "#FFC83D", padre=b)
for i, o in enumerate((ca, ve, v2)): pop(o, 4.1 + .1*i)
for q in range(6): mueve(b, 4.6 + q, 5.6 + q, (-2.4 + .62*q, .48, z0 + .72 + .07*(q % 2)), (-2.4 + .62*(q+1), .48, z0 + .72 + .07*((q+1) % 2)), lambda x: x); gira(b, 4.6 + q, 5.6 + q, an(4*(-1)**q), an(-4*(-1)**q))
playa = corte(suave([(-3.12, -2.12), (0, -2.2), (3.12, -2.12), (3.12, -.8), (1.6, -.95), (0, -.65), (-1.6, -.95), (-3.12, -.75)], 5), "#F3D9A4", (0, 0, z0), (0, 0, 0)); aparece(playa, 3.7); anima(playa, "scale", 3.7, 4.1, (.01, 1, 1), (1, 1, 1), rebote); suena(3.7, "hoja")
for k, (x, y, e, dd) in enumerate(((-2.55, -1.1, 1, 1), (2.5, -1.25, 1.15, -1), (1.8, -.9, .75, 1))):  # palmeras
    tr = corte(suave([(-.13, 0), (.13, 0), (.2*dd + .08, 1.2), (.42*dd + .07, 2.1), (.42*dd - .07, 2.1), (.2*dd - .08, 1.2)], 4), "#9A6236", (x, y, z0), (0, 0, 0)); tr.scale = (e, e, e); alza(tr, 4.3 + .15*k)
    for i, a in enumerate((-100, -62, -24, 20, 58, 98)): h = corte(suave([(0, 0), (.2, .4), (.17, .85), (0, 1.15), (-.17, .85), (-.2, .4)], 4), ("#2A7A5A", "#4FA56B")[i % 2], (.42*dd, 2.08, .03 + .012*i), (0, 0, an(-a)), .02, tr); pop(h, 4.75 + .15*k + .035*i, son="tic" if i % 3 == 0 else None); T.append(h)
so = vacio((-.55, -1.55, z0)); so.rotation_euler = (0, an(-10), 0); ESCONDE.append((corte(rect(.06, 1.35, 0, .68), "#F7F3EA", padre=so), 5.0))
for i in range(6): a, c = -math.pi/2 + i*math.pi/6, -math.pi/2 + (i+1)*math.pi/6; o = corte([(0, 0)] + [(.92*math.sin(a + (c-a)*q/5), .62*math.cos(a + (c-a)*q/5)) for q in range(6)], ("#EF5B3C", "#F7F3EA")[i % 2], (0, -.04, 1.12), padre=so); pop(o, 5.1 + .05*i, son="tic")
to = corte(rect(.6, 1.25), "#3FA3CF", (.55, -1.65, z0 + .04), (0, 0, an(-14)), .03); pop(to, 5.35)
for i in range(3): corte(rect(.6, .13, 0, -.4 + .4*i), "#F7F3EA", (0, 0, .03), (0, 0, 0), .02, to)
gl = vacio((1.0, .9, 1)); mueve(gl, 5.0, 6.6, (1.6, .95, .6), (-.95, .3, 3.75), sal, "aire")
for q in range(4): mueve(gl, 6.6 + q, 7.6 + q, (-.95 + .28*q, .3, 3.75 + .14*(q % 2)), (-.95 + .28*(q+1), .3, 3.75 + .14*((q+1) % 2)))
for i in range(5):
    x0, x1 = -.8 + .32*i, -.48 + .32*i; f = lambda x, s_: s_*math.sqrt(max(0, .64 - x*x)); o = corte([(x0 + (x1-x0)*q/6, f(x0 + (x1-x0)*q/6, 1)) for q in range(7)] + [((x1 + (x0-x1)*q/6)*(1 if True else 1), f(x1 + (x0-x1)*q/6, -1)*1.15) for q in range(7)], ("#EF5B3C", "#FFC83D")[i % 2], (0, .03*abs(i-2), 0), padre=gl); aparece(o, 5.0)
for o in (corte(rect(.42, .32, 0, -1.4), "#9A6236", padre=gl), corte(rect(.03, .6, -.16, -1.05), "#F7F3EA", (0, .03, 0), padre=gl), corte(rect(.03, .6, .16, -1.05), "#F7F3EA", (0, .03, 0), padre=gl)): aparece(o, 5.0)
for i, (x, y, z, w) in enumerate(((-2.3, 1.2, 3.5, 1.5), (2.2, .9, 3.0, 1.6), (.5, 1.7, 3.9, 1.2))):
    o = corte(nube(w), "#FFFFFF", (x, y, z)); pop(o, 5.6 + .15*i); T.append(o); mueve(o, 6.2 + .15*i, 10.9, (x, y, z), (x + .7, y, z), lambda q: q)
titulo(["No es solo", "un libro."], .5, 2.6); titulo(["Es tu próximo", "viaje."], 5.6, 10.35, "#1F5F8B", BLANCO)
termina(s, "papel_viaje", T)
