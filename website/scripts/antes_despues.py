"""Une la toma original y la edición final en un solo video (izquierda antes, derecha después).
La toma original usa los mismos cortes del montaje (edicion.json) para quedar sincronizada; sin corrección ni retoque."""
import json, pathlib, subprocess, shutil
C = pathlib.Path.home() / "Documents/Codex/2026-12-09/e/outputs"
R = pathlib.Path(__file__).resolve().parents[2]; P = R / "portfolio/antes-despues"
raw, fin = P / "original.mov", P / "editado.mp4"
if not raw.exists(): shutil.copy2(C / "Proyecto de edicion/Recursos/IMG_9460.MOV", raw)
if not fin.exists(): shutil.copy2(C / "De mensajes a clientes.mov.mp4", fin)
takes = json.loads((C / "Proyecto de edicion/edicion.json").read_text("utf8"))["takes"]
sel = "+".join(f"between(n\\,{a}\\,{b-1})" for a, b in takes)
O = R / "website/public/media/p/comparador"; O.mkdir(parents=True, exist_ok=True)
fc = (f"[0:v]fps=30,select='{sel}',setpts=N/30/TB,scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,setsar=1,format=yuv420p[a];"
      "[1:v]fps=30,scale=720:1280,setsar=1,format=yuv420p[b];[a][b]hstack=2:shortest=1[v]")
def run(dst, w, crf, extra):
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(raw),"-i",str(fin),"-filter_complex",fc+f";[v]scale={w}:-2[o]","-map","[o]","-map","1:a",
      "-c:v","libx264","-preset","slow","-crf",crf,"-pix_fmt","yuv420p","-c:a","aac","-b:a","112k","-movflags","+faststart","-map_metadata","-1",*extra,str(dst)],check=True)
run(O/"comparador-1440.mp4",1440,"26",[]); run(O/"comparador-960.mp4",960,"29",[])
subprocess.run(["ffmpeg","-v","error","-y","-ss","22.5","-i",str(O/"comparador-1440.mp4"),"-frames:v","1","-c:v","libwebp","-quality","76",str(O/"poster.webp")],check=True)
print([f"{f.name} {f.stat().st_size//1024}K" for f in O.iterdir()])
