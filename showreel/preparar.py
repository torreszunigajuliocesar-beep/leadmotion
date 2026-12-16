"""Corta los fragmentos del showreel, exporta el molar con alfa y compone la música original (síntesis propia, sin muestras)."""
import pathlib, subprocess, wave
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
A = pathlib.Path(__file__).parent; P = A.parent/"portfolio"
def m(i): return next(P.glob(f"*/{i}.mp4"))
C = {"cer1":("cerebro-dormir",13,3.2),"cer2":("cerebro-dormir",45.3,3),"cer3":("cerebro-dormir",19,3),"mie1":("por-que-sentimos-miedo",18,3.2),"mie2":("por-que-sentimos-miedo",34.5,3),
"mat1":("sumar-del-1-al-10",32.5,3.2),"mat2":("sumar-del-1-al-10",44,3),"per1":("carita-de-perro",6,3),"per2":("carita-de-perro",23.5,3),
"dsn1":("respiracion-bucal",19,4),"dsn2":("respiracion-bucal",53,3),"dsn3":("respiracion-bucal",36,3),"dsn4":("respiracion-bucal",23.8,2.5),
"par1":("pareja-sana",19,3),"par2":("pareja-sana",9.6,3),"par3":("pareja-sana",33.4,3),"y1":("tu-mejor-ano",1.7,3),"y2":("tu-mejor-ano",32.4,3.2),"y3":("tu-mejor-ano",21.4,3),
"lum1":("luma",17,3.2),"lum2":("luma",50,3.2),"rel1":("relampago",10.5,3),"rel2":("relampago",42,3),"aut1":("autos-mas-rapidos",20.9,3.2),"aut2":("autos-mas-rapidos",53,3),"aut3":("autos-mas-rapidos",33,3),
"ace1":("motor-sin-aceite",12.2,3.2),"ace2":("motor-sin-aceite",28.6,3),"ff1":("family-fighters",4.0,3),"ff2":("family-fighters",11.4,3.4)}
def corte(kv):
    k,(i,t,d)=kv
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(t),"-t",str(d),"-i",str(m(i)),"-an","-vf","fps=30,scale=1080:1920","-c:v","libx264","-crf","16","-preset","fast","-g","5","-pix_fmt","yuv420p",str(A/f"public/c/{k}.mp4")],check=True)
src = pathlib.Path.home()/"Desktop/CLAUDE VIDEOS/dental-studio/cache/3d/molar-corte-vertical-final"
def suavizar(im, i, plano="corte"):
    """En el render original la mitad del molar sale del encuadre; aquí se desvanece antes del borde para que no se vea cortada."""
    sube = lambda x: max(0., min(1., x)) ** 2 * (3 - 2 * max(0., min(1., x)))
    ancho = .03 + (.34 * sube((i - 30) / 16) * (1 - sube((i - 78) / 16)) if plano == "corte" else 0)
    w = im.width; x = (np.arange(w) + .5) / w
    r = np.clip((1 - x) / ancho, 0, 1); l = np.clip(x / .03, 0, 1)
    m = (r * r * (3 - 2 * r)) * (l * l * (3 - 2 * l))
    a = np.array(im); a[..., 3] = (a[..., 3] * m).astype("uint8"); return Image.fromarray(a)
def cuadro(i): suavizar(Image.open(src/f"f_{i:04d}.png").convert("RGBA"), i).save(A/f"public/molar/{i:03d}.webp",quality=88)
with ThreadPoolExecutor(5) as ex: list(ex.map(corte,C.items())); list(ex.map(cuadro,range(1,211)))
# --- música ---
SR,BPM=48000,120; B=60/BPM; DUR=34.0; N=int(SR*DUR); L=np.zeros(N); R=np.zeros(N); rng=np.random.default_rng(7)
def pon(x,beat,g=1,pan=0):
    i=int(beat*B*SR)
    if i>=N: return
    x=x[:N-i]*g; L[i:i+len(x)]+=x*np.sqrt((1-pan)/2)*1.2; R[i:i+len(x)]+=x*np.sqrt((1+pan)/2)*1.2
def t(d): return np.arange(int(SR*d))/SR
def filt(x,lo=0,hi=24000):
    F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); F*=1/(1+(f/max(hi,1))**6)
    if lo: F*=1-1/(1+(f/lo)**6)
    return np.fft.irfft(F,len(x))
def kick(): x=t(.34); return np.tanh(1.8*np.sin(2*np.pi*(46*x+ (150/28)*(1-np.exp(-28*x))))*np.exp(-9*x))
def clap(): x=t(.2); e=np.exp(-22*x)+.6*np.exp(-160*np.abs(x-.012)); return filt(rng.normal(size=len(x)),900,7000)*e*.8
def hat(d=.05): x=t(.16); return filt(rng.normal(size=len(x)),7500,16000)*np.exp(-x/d)
def nota(f,d,br=1800,at=.004,dec=5):
    x=t(d); s=sum(np.sin(2*np.pi*f*k*(1+j*.0025)*x)/k for k in range(1,14) for j in(-1,1)); 
    return filt(s,0,br)*np.minimum(1,x/at)*np.exp(-dec*x)*.3
def hz(n): return 440*2**((n-69)/12)
def golpe(): x=t(1.8); return np.tanh(2*np.sin(2*np.pi*(34*x+3*(1-np.exp(-20*x))))*np.exp(-2.6*x))+filt(rng.normal(size=len(x)),200,3500)*np.exp(-7*x)*.5
def subida(d): x=t(d); return filt(rng.normal(size=len(x)),1200,9000)*(x/d)**3*.5
K,CL,H,HA=kick(),clap(),hat(),hat(.16)
ac=[[57,60,64,71],[53,57,60,67],[48,55,59,64],[55,59,62,69]]; raiz=[33,29,36,31]
for b in range(0,8,1): pon(H,b,.25,.3); pon(H,b+.5,.12,-.3)
pon(golpe(),0,.7); pon(golpe(),4,.8); pon(subida(2),4,.6)
for b in range(8,60):
    comp=(b//4)%4; pausa=48<=b<50
    if not pausa: pon(K,b,.95)
    if b%2==1: pon(CL,b,.5)
    pon(H,b,.16,.2); pon(HA,b+.5,.22,-.15); pon(H,b+.25,.09,.5); pon(H,b+.75,.12,-.5)
    for o,g in((0.5,.8),(.75,.5)): pon(nota(hz(raiz[comp]+12),.24,420,dec=7),b+o,.62*g)
    if b%4==0:
        for j,n in enumerate(ac[comp]): pon(nota(hz(n),1.9,1500 if b<28 else 2300,.02,1.6),b,.16,(j-1.5)/2.4)
    if b>=16:
        for q in range(4): n=ac[comp][(q*3+b)%4]+12; pon(nota(hz(n),.22,3600,dec=15),b+q/4,.13 if b<28 else .2,(-1)**q*.55)
for b in(8,16,28,40,48,60): pon(golpe(),b,.6)
for b in(14,26,38,46,58): pon(subida(1),b,.5)
for j,n in enumerate([45,57,60,64,69,71]): pon(nota(hz(n),4,2600,.01,.9),60,.24,(j-2.5)/3)
# compresión lateral con el bombo
env=np.ones(N)
for b in range(8,60):
    i=int(b*B*SR); w=int(.2*SR); env[i:i+w]=np.minimum(env[i:i+w],np.linspace(.55,1,w))
x=np.stack([L*env,R*env]); 
d=int(.375*SR); e=np.zeros_like(x)
for k in range(1,5): e[:, d*k:]+=x[::-1 if k%2 else 1][:, :-d*k]*.26**k*1.6
x=np.tanh((x+e*.5)*.85); x/=np.abs(x).max()/.89; f=int(1.6*SR); x[:,-f:]*=np.linspace(1,0,f)**1.5
with wave.open(str(A/"public/musica.wav"),"wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x.T*32767).astype("<i2").tobytes())
