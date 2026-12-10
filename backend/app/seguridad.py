"""Autenticación por token (encabezado Authorization: Bearer <token>).

El token es una cadena firmada con SECRET_KEY que contiene el id del usuario y expira a las
HORAS_TOKEN horas. La API no guarda sesiones (es stateless): cada petición trae su token.
"""

import hmac
from functools import wraps

from flask import current_app, g, request
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer

from app.errores import ApiError
from app.extensiones import db
from app.modelos import Usuario

SAL_TOKEN = "cryptowallet-token-acceso"


def _serializador() -> URLSafeTimedSerializer:
    return URLSafeTimedSerializer(current_app.config["SECRET_KEY"], salt=SAL_TOKEN)


def generar_token(usuario: Usuario) -> str:
    """Crea un token firmado para el usuario."""
    return _serializador().dumps({"id": usuario.id_usuario})


def segundos_validez() -> int:
    return current_app.config["HORAS_TOKEN"] * 3600


def requiere_token(vista):
    """Decorador: exige un token válido y deja al usuario autenticado en g.usuario."""

    @wraps(vista)
    def vista_protegida(*args, **kwargs):
        encabezado = request.headers.get("Authorization", "")
        tipo, _, token = encabezado.partition(" ")
        if tipo != "Bearer" or not token:
            raise ApiError(401, "Falta el token de acceso (Authorization: Bearer <token>).")
        try:
            datos = _serializador().loads(token, max_age=segundos_validez())
        except SignatureExpired:
            raise ApiError(401, "El token expiró. Inicie sesión de nuevo.")
        except BadSignature:
            raise ApiError(401, "El token no es válido.")
        g.usuario = db.session.get(Usuario, datos.get("id"))
        if g.usuario is None:
            raise ApiError(401, "El usuario del token ya no existe.")
        return vista(*args, **kwargs)

    return vista_protegida


def requiere_clave_servicio(vista):
    """Decorador para servicios internos: exige el encabezado X-Api-Key correcto."""

    @wraps(vista)
    def vista_protegida(*args, **kwargs):
        clave = request.headers.get("X-Api-Key", "")
        # compare_digest evita ataques por diferencia de tiempos al comparar claves.
        if not hmac.compare_digest(clave, current_app.config["CLAVE_SERVICIO"]):
            raise ApiError(403, "Clave de servicio inválida.")
        return vista(*args, **kwargs)

    return vista_protegida
