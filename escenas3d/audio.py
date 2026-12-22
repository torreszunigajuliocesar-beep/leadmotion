"""Música y efectos de las piezas de arquitectura e ingeniería. Uso: python audio.py"""
from sintesis import *
# Arquitectura: del silencio del plano a la calidez de la noche
p = Pista(); base(p, [[57,60,64,71],[53,57,60,64],[60,64,67,71],[55,59,62,69],[53,57,60,67]], [33,29,36,31,29], 3)
for t, d in ((.45, .5), (1.0, .45), (1.4, .7), (2.0, .4)): p.pon(lapiz(d), t, .8, rng.uniform(-.5, .5))
p.pon(aire(1), 2, .5); p.pon(golpe(), 3, .8); p.pon(golpe(), 5.8, .8); p.pon(golpe(), 7.0, .9)
for i in range(42): p.pon(toc(420 + i*7), 6.85 + i*.03, .16, -.5 + i/42)
for i in range(30): p.pon(toc(230 + i*3), 7.55 + i*.03, .2, .5 - i/30)
p.pon(aire(1.3), 8.6, .5, .2); p.pon(aire(1.4), 10.6, .5); p.pon(golpe(), 12, .7)
for j, n in enumerate((69, 72, 76, 81, 84)): p.pon(tecla(n, 3), 12.0 + j*.09, .4, (j - 2) / 3, .8)
p.guarda("arquitectura")
# Ingeniería: pulso mecánico y metal
p = Pista(); base(p, [[50,57,62,65],[48,55,60,64],[46,53,58,62],[48,55,60,67],[50,57,62,69]], [26,24,22,24,26], 2.5, denso=.8)
for i in range(64): t = i*.25; p.pon(metal(1900 + 160*(i % 3), .12), t, .13 if 2.5 < t < 14.8 else .07, (-1) ** i * .4, .3)
for i in range(8): p.pon(metal(900 + i*60, .3), 2.4 + i*.05, .3, -.6 + i*.17); p.pon(metal(700 + i*40, .35), 14.0 + i*.05, .34, -.6 + i*.17); p.pon(toc(150), 14.1 + i*.05, .3)
p.pon(aire(.9), 2, .5)
for k, t in enumerate((3.0, 3.25, 3.5, 3.75, 4.0)): p.pon(aire(.5, False), t, .35, (-1) ** k * .3); p.pon(metal(520 + 90*k, .9), t, .32, (-1) ** k * .3, .5)
for k, t in enumerate((8.7, 8.95, 9.2, 9.45)): p.pon(toc(120), t, .8); p.pon(metal(430 + 60*k, .7), t, .35)
p.pon(golpe(), 9.5, .8); p.pon(aire(1), 12.9, .5); p.pon(golpe(), 13.95, .9); p.pon(golpe(), 14.6, .7); p.guarda("ingenieria")
# Interiorismo: cálido y ligero
p = Pista(); base(p, [[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,65],[53,57,60,64]], [36,33,29,31,29], 2, denso=1.15)
for i in range(46): p.pon(toc(300 + rng.uniform(-60, 90)), .85 + i*.027, .2, -.6 + i/40)
for i in range(30): p.pon(toc(520 + i*6), 2.0 + i*.022, .1, -.2 + i/60)
for t, f in ((2.95, 95), (3.4, 170), (3.45, 210), (3.95, 105), (4.35, 130), (4.55, 160), (4.95, 220), (5.25, 260), (5.3, 280)): p.pon(toc(f), t, .85, rng.uniform(-.4, .4))
for i in range(26): p.pon(toc(480 + rng.uniform(-90, 90)), 4.55 + i*.018, .1, .5)
for t, r in ((6.6, 0), (9.4, 3)):
    p.pon(aire(1.0), t - .1, .45, -.3); p.pon(aire(1.0, False), t + .75, .4, .3)
    for j, n in enumerate((72, 76, 79, 83, 88)): p.pon(tecla(n + r, 2), t + .2 + j*.12, .3, -.6 + j*.3, .8)
p.pon(aire(1.2), 11.4, .4); p.pon(toc(900), 12.55, .8); p.pon(golpe(), 12.6, .5)
for j, n in enumerate((65, 69, 72, 76, 81)): p.pon(tecla(n, 3.2), 12.65 + j*.1, .36, (j - 2) / 3, .8)
p.guarda("interiorismo")
