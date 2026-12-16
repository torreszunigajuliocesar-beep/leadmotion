"""Optimiza los maestros de portfolio/ para la web. Nunca modifica los originales.

  python scripts/procesar_media.py              procesa lo que falte
  python scripts/procesar_media.py --forzar ID  rehace un proyecto
"""
import json, os, pathlib, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

RAIZ = pathlib.Path(__file__).resolve().parents[2]
PORT, OUT = RAIZ / "portfolio", RAIZ / "website/public/media/p"
CASA = pathlib.Path.home()
forzar = set(sys.argv[2:]) if "--forzar" in sys.argv else set()


def ff(*a):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, a)], check=True)


def x264(crf, perfil="high"):
    return ["-c:v", "libx264", "-preset", "slow", "-crf", crf, "-profile:v", perfil, "-pix_fmt", "yuv420p",
            "-movflags", "+faststart", "-map_metadata", "-1"]


def procesar(p):
    maestro = PORT / p["carpeta"] / f"{p['id']}.mp4"
    if not maestro.exists():
        origen = CASA / p["origen"]
        if origen.suffix.lower() == ".mp4":
            shutil.copy2(origen, maestro)
        else:  # .mov: mismo flujo de video y audio en contenedor mp4
            ff("-i", origen, "-c", "copy", "-map", "0:v:0", "-map", "0:a:0?", maestro)
    d = OUT / p["id"]
    if d.exists() and p["id"] not in forzar:
        return f"{p['id']}: ya existe"
    d.mkdir(parents=True, exist_ok=True)
    t, dur = p["preview"]
    ff("-i", maestro, "-vf", "scale=720:1280:flags=lanczos,fps=30", *x264(27), "-maxrate", "1400k", "-bufsize", "2800k",
       "-c:a", "aac", "-b:a", "112k", "-ac", "2", d / "720.mp4")
    ff("-i", maestro, "-vf", "scale=432:768:flags=lanczos,fps=30", *x264(29, "main"), "-maxrate", "520k", "-bufsize", "1040k",
       "-c:a", "aac", "-b:a", "72k", "-ac", "2", d / "480.mp4")
    ff("-ss", t, "-t", dur, "-i", maestro, "-an", "-vf", "scale=360:640:flags=lanczos,fps=24", *x264(30, "main"), d / "previa.mp4")
    for nombre, w, q in (("poster", 720, 74), ("mini", 360, 68)):
        ff("-ss", p["poster"], "-i", maestro, "-frames:v", "1", "-vf", f"scale={w}:-2:flags=lanczos", "-c:v", "libwebp", "-quality", q, d / f"{nombre}.webp")
    # Cuadro inicial de la previa: evita el salto visual al arrancar el bucle
    ff("-ss", t, "-i", maestro, "-frames:v", "1", "-vf", "scale=360:-2:flags=lanczos", "-c:v", "libwebp", "-quality", 66, d / "inicio.webp")
    return f"{p['id']}: " + " ".join(f"{f.name}={f.stat().st_size//1024}K" for f in sorted(d.iterdir()))


if __name__ == "__main__":
    lista = json.loads((PORT / "fuentes.json").read_text(encoding="utf8"))
    with ThreadPoolExecutor(max(2, (os.cpu_count() or 4) // 4)) as ex:
        for r in ex.map(procesar, lista):
            print(r, flush=True)
