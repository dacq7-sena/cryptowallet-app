"""Servicios de registro e inicio de sesión (RF01 y RF02)."""

from flask import Blueprint, jsonify

from app.api import PREFIJO, cuerpo_json
from app.errores import ApiError
from app.esquemas import IngresoEsquema, RegistroEsquema
from app.serializadores import usuario_json
from app.seguridad import generar_token, segundos_validez
from app.servicios.usuarios import RegistroInvalido, autenticar, registrar_usuario

bp = Blueprint("auth", __name__, url_prefix=f"{PREFIJO}/auth")


def _respuesta_con_token(usuario, estado: int):
    return (
        jsonify(
            token=generar_token(usuario),
            tipo_token="Bearer",
            expira_en_segundos=segundos_validez(),
            usuario=usuario_json(usuario),
        ),
        estado,
    )


@bp.post("/registro")
def registrar():
    """Crea la cuenta con USD 10.000 de saldo y portafolio vacío, y devuelve un token."""
    datos = RegistroEsquema().load(cuerpo_json())
    try:
        usuario = registrar_usuario(datos["nombre"], datos["correo"], datos["contrasena"])
    except RegistroInvalido as error:
        raise ApiError(409, str(error))
    return _respuesta_con_token(usuario, 201)


@bp.post("/login")
def iniciar_sesion():
    """Valida correo y contraseña y devuelve un token de acceso."""
    datos = IngresoEsquema().load(cuerpo_json())
    usuario = autenticar(datos["correo"], datos["contrasena"])
    if usuario is None:
        # Mismo mensaje para correo o contraseña incorrectos: no revela cuál falló.
        raise ApiError(401, "Correo o contraseña incorrectos.")
    return _respuesta_con_token(usuario, 200)
