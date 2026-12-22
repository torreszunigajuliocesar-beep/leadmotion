#!/usr/bin/env bash
# Hoja de prueba de una escena. Uso: bash prueba.sh escena t1,t2,... [porcentaje]
cd "$(dirname "$0")"; BL="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"; D=/d/LEADMOTION/renders3d/$1; rm -f $D/p_*.png
"$BL" -b --factory-startup -P $1.py -- pruebas $2 ${3:-40} 2>&1 | grep -E "Error|line [0-9]+," | cut -c1-170
cd $D && n=$(ls p_*.png | wc -l) && ffmpeg -v error -y $(for f in p_*.png; do echo -i $f; done) -filter_complex hstack=$n h.png; echo "$1: $n"
