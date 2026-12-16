#!/usr/bin/env bash
# Renderiza el showreel y genera las versiones web. Uso: bash exportar.sh  (opcional: CHROME_HEADLESS=/ruta/chrome-headless-shell.exe)
set -e
cd "$(dirname "$0")"; node render.mjs
W="${WEB:-$HOME/Desktop/PAGINAS WEB/LEADMOTION}"; S="$W/website/public/media/showreel"; mkdir -p "$S"; cp out/*.mp4 "$W/portfolio/showreel/"
for o in horizontal vertical; do
  [ $o = horizontal ] && { a=1600:900; b=960:540; } || { a=810:1440; b=540:960; }
  I=out/showreel-$o.mp4
  ffmpeg -v error -y -i $I -vf scale=$a:flags=lanczos -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$S/$o-alta.mp4"
  ffmpeg -v error -y -i $I -vf scale=$b:flags=lanczos -c:v libx264 -preset slow -crf 29 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart "$S/$o-baja.mp4"
  ffmpeg -v error -y -ss 5.5 -i $I -frames:v 1 -vf scale=$b -c:v libwebp -quality 72 "$S/$o.webp"
done
