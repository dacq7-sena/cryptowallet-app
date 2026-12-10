"""Servicios del perfil del usuario autenticado."""

from flask import Blueprint, g, jsonify

from app.api import PREFIJO, cuerpo_json
from app.errores import ApiError
from app.esquemas import EliminarCuentaEsquema, PerfilEsquema
from app.extensiones import db
from app.serializadores import usuario_json
from app.seguridad import requiere_token

bp = Blueprint("usuarios", __name__, url_prefix=f"{PREFIJO}/usuarios")


@bp.get("/me")
@requiere_token
def ver_perfil():
    """Datos del usuario dueño del token."""
    return jsonify(usuario=usuario_json(g.usuario))


@bp.patch("/me")
@requiere_token
def actualizar_perfil():
    """Cambia el nombre del usuario. El correo y el saldo no se editan por este servicio."""
    datos = PerfilEsquema().load(cuerpo_json())
    g.usuario.nombre = datos["nombre"]
    db.session.commit()
    return jsonify(usuario=usuario_json(g.usuario))


@bp.delete("/me")
@requiere_token
def eliminar_cuenta():
    """Elimina la cuenta, su portafolio y su historial. Pide la contraseña como confirmación."""
    datos = EliminarCuentaEsquema().load(cuerpo_json())
    if not g.usuario.verificar_contrasena(datos["contrasena"]):
        raise ApiError(403, "La contraseña no es correcta.")
    db.session.delete(g.usuario)
    db.session.commit()
    return "", 204
