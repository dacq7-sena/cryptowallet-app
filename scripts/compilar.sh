#!/usr/bin/env bash
# Compila la versión de CryptoWallet Educativa y arma el paquete para GitHub Releases.
#   - frontend/dist/index.html       → front-end en React compilado (un solo archivo)
#   - backend/dist/*.whl             → paquete instalable del back-end (Flask)
#   - release/cryptowallet-app-<versión>.zip → los dos compilados + scripts SQL + guía
# Uso (desde la raíz del repositorio): bash scripts/compilar.sh
set -euo pipefail

RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
VERSION="$(grep -m1 '^version' "$RAIZ/backend/pyproject.toml" | cut -d'"' -f2)"
PAQUETE="cryptowallet-app-$VERSION"

echo "== 1/3 Front-end (Vite)"
cd "$RAIZ/frontend"
npm ci --no-audit --no-fund
npm run build

echo "== 2/3 Back-end (wheel)"
cd "$RAIZ/backend"
rm -rf dist build ./*.egg-info
python -m build --wheel
rm -rf build ./*.egg-info

echo "== 3/3 Paquete de la versión"
SALIDA="$RAIZ/release/$PAQUETE"
rm -rf "$SALIDA" "$SALIDA.zip"
mkdir -p "$SALIDA/frontend" "$SALIDA/sql"
cp "$RAIZ"/backend/dist/*.whl "$SALIDA/"
cp "$RAIZ/frontend/dist/index.html" "$SALIDA/frontend/"
cp "$RAIZ"/backend/sql/*.sql "$SALIDA/sql/"
cp "$RAIZ/backend/.env.example" "$SALIDA/.env.example"
cp "$RAIZ/docs/INSTALACION_VERSION.md" "$SALIDA/LEAME.md"
(cd "$RAIZ/release" && zip -qr "$PAQUETE.zip" "$PAQUETE")
echo "Listo: release/$PAQUETE.zip"
