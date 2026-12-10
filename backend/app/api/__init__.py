"""Servicios web REST de CryptoWallet Educativa, versión 1 (prefijo /api/v1)."""

from flask import request

from app.errores import ApiError

PREFIJO = "/api/v1"


def cuerpo_json() -> dict:
    """Lee el cuerpo JSON de la petición; responde 415 o 400 si no es JSON válido."""
    if not request.is_json:
        raise ApiError(415, "El cuerpo debe enviarse como JSON (Content-Type: application/json).")
    datos = request.get_json(silent=True)
    if not isinstance(datos, dict):
        raise ApiError(400, "El cuerpo JSON no es válido o no es un objeto.")
    return datos
