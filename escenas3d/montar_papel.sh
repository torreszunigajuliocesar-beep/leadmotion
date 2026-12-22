#!/usr/bin/env bash
# Une fotogramas (15 poses/s, cada una dos cuadros a 30) y sonido. Uso: bash montar_papel.sh escena
set -e
cd "$(dirname "$0")/../showreel"; e=$1; R=/d/LEADMOTION/renders3d/$e
until [ -s $R/f/f_0180.png ]; do sleep 3; done; sleep 3
[ "$(find $R/f -name '*.png' -size +0 | wc -l)" = 180 ] || { echo "faltan fotogramas en $e"; exit 1; }
ffmpeg -v error -y -framerate 15 -i $R/f/f_%04d.png -i public/p3d/$e.wav -r 30 -c:v libx264 -crf 15 -preset medium -tune animation -pix_fmt yuv420p -c:a aac -b:a 192k -shortest out/$e.mp4
ffmpeg -v error -y -i out/$e.mp4 -vf "fps=1,scale=214:-2,tile=12x1" -frames:v 1 out/$e-hoja.png
ffprobe -v error -show_entries format=duration,size -of csv=p=0 out/$e.mp4
