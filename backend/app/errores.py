"""Errores de la API con un formato JSON único.

Toda respuesta de error tiene la forma:
    {"error": {"codigo": "VALIDACION", "mensaje": "...", "detalles": {...}}}
así el cliente (front-end) siempre sabe dónde leer el problema.
"""

from flask import Flask, jsonify
from marshmallow import ValidationError
from werkzeug.exceptions import HTTPException

from app.extensiones import db

# Código interno para cada estado HTTP que devuelve la API.
CODIGOS_HTTP = {
    400: "PETICION_INVALIDA",
    401: "NO_AUTENTICADO",
    403: "PROHIBIDO",
    404: "NO_ENCONTRADO",
    405: "METODO_NO_PERMITIDO",
    409: "CONFLICTO",
    415: "TIPO_NO_SOPORTADO",
    422: "VALIDACION",
    500: "ERROR_INTERNO",
    502: "SERVICIO_EXTERNO",
}


class ApiError(Exception):
    """Error controlado que la API devuelve al cliente con su estado HTTP."""

    def __init__(self, estado: int, mensaje: str, detalles: dict | None = None):
        super().__init__(mensaje)
        self.estado = estado
        self.mensaje = mensaje
        self.detalles = detalles


def respuesta_error(estado: int, mensaje: str, detalles: dict | None = None):
    cuerpo = {"codigo": CODIGOS_HTTP.get(estado, "ERROR"), "mensaje": mensaje}
    if detalles:
        cuerpo["detalles"] = detalles
    return jsonify(error=cuerpo), estado


def registrar_manejadores(app: Flask) -> None:
    """Convierte cualquier error en una respuesta JSON con el formato único."""

    @app.errorhandler(ApiError)
    def manejar_api_error(error: ApiError):
        return respuesta_error(error.estado, error.mensaje, error.detalles)

    @app.errorhandler(ValidationError)
    def manejar_validacion(error: ValidationError):
        # Errores de los esquemas marshmallow: se devuelve el detalle por campo.
        return respuesta_error(422, "Los datos enviados no son válidos.", error.messages)

    @app.errorhandler(HTTPException)
    def manejar_http(error: HTTPException):
        mensajes = {
            404: "El recurso solicitado no existe.",
            405: "El método HTTP no está permitido en esta ruta.",
        }
        return respuesta_error(error.code, mensajes.get(error.code, error.description))

    @app.errorhandler(Exception)
    def manejar_inesperado(error: Exception):
        # Nunca se envían al cliente detalles internos del servidor.
        db.session.rollback()
        app.logger.exception("Error no controlado: %s", error)
        return respuesta_error(500, "Ocurrió un error interno. Intente de nuevo más tarde.")
