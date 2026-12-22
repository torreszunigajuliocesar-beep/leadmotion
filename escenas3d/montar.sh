#!/usr/bin/env bash
# Espera a que una escena termine de renderizarse y monta el video final en showreel/out/. Uso: bash montar.sh escena
set -e
cd "$(dirname "$0")/../showreel"; e=$1; R=${RENDERS:-/d/LEADMOTION/renders3d}/$e; U=$(printf "$R/f/f_%04d.png" 510)
until [ -s "$U" ]; do sleep 4; done; sleep 4
[ "$(find $R/f -name '*.png' -size +0 | wc -l)" = 510 ] || { echo "faltan fotogramas en $e"; exit 1; }
ffmpeg -v error -y -framerate 30 -i $R/f/f_%04d.png -c:v libx264 -crf 12 -preset fast -g 15 -pix_fmt yuv420p public/p3d/$e.mp4
[ -f $R/rotulos.json ] && cp $R/rotulos.json public/p3d/$e.json
node profesiones.mjs $e
ffmpeg -v error -y -i out/$e.mp4 -vf "fps=8/17,scale=320:-2,tile=8x1" -frames:v 1 out/$e-hoja.png
ffprobe -v error -show_entries format=duration,size -of csv=p=0 out/$e.mp4
