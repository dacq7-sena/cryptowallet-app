# Imagen de producción de CryptoWallet Educativa (Railway u otro servidor con Docker).
# Etapa 1: compila el front-end en React. Etapa 2: back-end Flask servido con Gunicorn,
# que entrega la API en /api/v1 y el front-end compilado en "/".

# ---------- Etapa 1: front-end ----------
FROM node:24-slim AS frontend
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

# ---------- Etapa 2: back-end ----------
FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    FRONTEND_DIST=/app/frontend/dist
WORKDIR /app/backend
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ ./
COPY --from=frontend /app/frontend/dist /app/frontend/dist
# El proceso no corre como root.
RUN useradd --create-home app && chown -R app /app
USER app
# Railway define PORT; en local se usa 5000.
CMD gunicorn "app:create_app()" --bind "0.0.0.0:${PORT:-5000}" --workers 2 --access-logfile -
