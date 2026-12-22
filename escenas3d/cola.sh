#!/usr/bin/env bash
# Renderiza las escenas una tras otra (una sola tarjeta gráfica). Reanuda donde se quedó. Uso: bash cola.sh escena...
cd "$(dirname "$0")"; BL="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"; R=/d/LEADMOTION/renders3d
for e in "$@"; do mkdir -p $R/$e/f; find $R/$e/f -type f -size 0 -delete; "$BL" -b --factory-startup -P $e.py > $R/$e/log.txt 2>&1; done
