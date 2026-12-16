#!/usr/bin/env bash
# Compila la versión pública y la sube a la rama gh-pages, desde donde GitHub Pages la sirve.
# Uso: npm run publicar
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build
origen=$(git remote get-url origin); nombre=$(git config user.name); correo=$(git config user.email)
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
export GIT_DIR="$tmp/repo" GIT_WORK_TREE="$PWD/dist"
git init -q -b gh-pages
git config core.autocrlf false
cd dist && git add -A .
git -c user.name="$nombre" -c user.email="$correo" commit -q -m "Publicar sitio"
git push -f "$origen" gh-pages
