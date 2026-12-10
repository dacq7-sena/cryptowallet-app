"""Servicio de salud y documentación de la API."""

from pathlib import Path

from flask import Blueprint, Response, jsonify, render_template
from sqlalchemy import text

from app.api import PREFIJO
from app.extensiones import db

bp = Blueprint("salud", __name__)
ARCHIVO_OPENAPI = Path(__file__).resolve().parent.parent / "openapi.yaml"


@bp.get(f"{PREFIJO}/salud")
def salud():
    """Indica si la API y la base de datos responden (útil para monitoreo)."""
    try:
        db.session.execute(text("SELECT 1"))
        base_datos = "disponible"
    except Exception:  # noqa: BLE001 - cualquier fallo de conexión cuenta como no disponible
        base_datos = "no disponible"
    estado = 200 if base_datos == "disponible" else 503
    return jsonify(estado="ok" if estado == 200 else "degradado", base_datos=base_datos), estado


@bp.get(f"{PREFIJO}/openapi.yaml")
def especificacion():
    """Especificación OpenAPI 3 de todos los servicios."""
    return Response(ARCHIVO_OPENAPI.read_text(encoding="utf-8"), mimetype="application/yaml")


@bp.get("/docs")
def documentacion():
    """Documentación interactiva (Swagger UI) generada a partir de openapi.yaml."""
    return render_template("docs.html")
