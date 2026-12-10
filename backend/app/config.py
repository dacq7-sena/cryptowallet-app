"""Configuración de la API, leída de variables de entorno o del archivo .env."""

import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

# Carpeta del build del front-end dentro del repositorio: ../frontend/dist
DIST_POR_DEFECTO = Path(__file__).resolve().parents[2] / "frontend" / "dist"


class Config:
    """Configuración de desarrollo y producción."""

    SECRET_KEY = os.environ.get("SECRET_KEY", "clave-solo-para-desarrollo")
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        "DATABASE_URL",
        "mysql+pymysql://root:@localhost:3306/cryptowallet_educativa?charset=utf8mb4",
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {"pool_pre_ping": True}
    # Clave del servicio interno que actualiza precios (encabezado X-Api-Key).
    CLAVE_SERVICIO = os.environ.get("CLAVE_SERVICIO", "clave-de-servicio-desarrollo")
    # Orígenes del navegador autorizados (CORS), separados por coma.
    ORIGENES_PERMITIDOS = os.environ.get("ORIGENES_PERMITIDOS", "http://localhost:5173")
    HORAS_TOKEN = int(os.environ.get("HORAS_TOKEN", "8"))
    # Carpeta con el front-end compilado (npm run build) que se sirve en "/".
    FRONTEND_DIST = os.environ.get("FRONTEND_DIST", str(DIST_POR_DEFECTO))
    # Las respuestas JSON conservan tildes y ñ sin escaparlas.
    JSON_AS_ASCII = False


class ConfigPruebas(Config):
    """Pruebas automáticas: SQLite en memoria y claves fijas."""

    TESTING = True
    SECRET_KEY = "clave-de-pruebas"
    CLAVE_SERVICIO = "servicio-de-pruebas"
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    SQLALCHEMY_ENGINE_OPTIONS = {}
