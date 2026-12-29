#!/usr/bin/env bash
# Remonta o kit do zero (Three.js, Rapier, Vite e Blender em Python). Precisa de Python 3.13 e Node 22.
set -e
cd "$(dirname "$0")"
npm ci --silent
python3 -m venv venv
venv/bin/pip install -q bpy
mkdir -p public
venv/bin/python teste-visual/deserto.py
