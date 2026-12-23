"""Música y efectos de los videos sobre la página (showreel/src/Pagina.tsx). Los tiempos son los mismos del montaje. Uso: python audio_pagina.py"""
import sintesis as S
from sintesis import *
S.DUR = 15; S.N = SR * 15
def pulso(f=1500): x = T(.05); return (np.sin(2*np.pi*f*x) * np.exp(-110*x) + fil(rng.normal(size=len(x)), 2000, 9000) * np.exp(-260*x) * .8) * .8
def burbuja(f=420): x = T(.16); return np.sin(2*np.pi*(f*x + 900*x**2)) * np.exp(-22*x) * np.minimum(1, x/.004) * .7
def barrido(d=.75): x = T(d); return fil(rng.normal(size=len(x)), 300, 4200) * np.sin(np.pi*x/d)**2.5 * .42
def listo(n): return sum(np.pad(tecla(n + k, 1.2, 6000), (int(SR*i*.075), int(SR*.3) - int(SR*i*.075))) for i, k in enumerate((0, 4, 7, 12)))
def caja_(): x = T(.16); return fil(rng.normal(size=len(x)), 900, 7000) * np.exp(-28*x) * .5
def cuerda(n, d=.32): x = T(d); return fil(sum(np.sin(2*np.pi*hz(n)*k*x + k) / k for k in range(1, 9)), 0, 2600) * np.exp(-9*x) * np.minimum(1, x/.003) * .4
V = {  # tono, acordes, toques, desplazamientos, burbujas, cambios aplicados, aprobaciones, clics suaves
 "proceso": (112, [[57,60,64,67],[53,57,60,64],[60,64,67,71],[55,59,62,64]], [1.5,11.3,14.05], [1.75,4.4,7.7,12.3], [2.45,2.95,3.45,3.9,8.6,9], [5.4], [11.35], [4.95,5.1,5.25,5.4,10]),
 "escucha": (100, [[62,65,69,72],[58,62,65,69],[65,69,72,76],[60,64,67,70]], [1.45,14.05], [1.7,7.1,9.9,12.3], [2.3], [], [], [3+i*.29 for i in range(12)] + [8.05,8.45,8.85,11,11.1,11.2,11.3]),
 "objetivo": (120, [[60,63,67,70],[56,60,63,67],[63,67,70,74],[58,62,65,68]], [3.95,6.15,8.35,14.05], [1.35,10.5,12.3], [], [4,6.2,8.4], [], [4.37,4.73,5.1,5.47,5.83,6.93,7.67]),
 "revisas": (108, [[64,67,71,74],[60,64,67,71],[55,59,62,66],[62,66,69,73]], [14.05], [1.35,12.3], [3.75,6.7,8.8], [5.4,7.75,9.9], [11], [3.95+i*.07 for i in range(9)] + [6.9+i*.07 for i in range(8)] + [9+i*.07 for i in range(8)]),
 "apruebas": (116, [[59,62,66,69],[55,59,62,66],[62,66,69,73],[57,61,64,67]], [4.7,8.5,14.05], [1.35,5.3,10.1,12.3], [3.4], [6], [9.1], [7.2])}
for n, (bpm, ac, toques, baja, burb, cambio, ok, clic) in V.items():
    p = Pista(); b = 60 / bpm; i = 0; t = 0.
    while t < 14.6:
        a = ac[(i // 8) % 4]; k = i % 8; lleno = 1.7 < t < 12.3; fin = t >= 12.6
        if k == 0: p.pon(pad(a, 4*b + .9, 1500), t, .55, rev=.5)
        if (lleno or fin) and k % 2 == 0: p.pon(bombo(11), t, .7, rev=.02)
        if (lleno or fin) and k in (2, 6): p.pon(caja_(), t, .5, 0, .2)
        if t > .9 and k % 2 == 1: p.pon(shaker(), t, .3, .3, .1)
        if (lleno or fin) and k in (0, 3, 5): p.pon(bajo(a[0] - 24, .4), t, .8, rev=.02)
        p.pon(cuerda(a[(i * 3) % 4] + (12 if k in (3, 6) else 0)), t, .34 if t > 1.7 else .2, (-1)**i * .45, .5)
        t += b / 2; i += 1
    p.pon(barrido(.95), 0, .6, rev=.3)
    for x in toques: p.pon(pulso(), x, .9, rev=.15); p.pon(toc(210), x, .55, rev=.1)
    for j, x in enumerate(baja): p.pon(barrido(), x, .75, rev=.25); p.pon(golpe(), x + .55, .32, rev=.2)
    for j, x in enumerate(burb): p.pon(burbuja(380 + 60 * (j % 3)), x, .6, (-.35, .35)[j % 2], .2)
    for x in clic: p.pon(pulso(rng.uniform(1700, 2600)), x, .22, rng.uniform(-.4, .4), .1)
    for x in cambio: p.pon(barrido(.5), x - .15, .6, rev=.3); p.pon(tecla(ac[0][2] + 12, 1.2, 6000), x + .1, .45, rev=.6)
    for x in ok: p.pon(listo(ac[0][0] + 12), x, .6, rev=.6)
    p.guarda("pagina_" + n)
