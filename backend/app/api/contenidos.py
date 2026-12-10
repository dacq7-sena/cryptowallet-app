"""Servicios del contenido educativo y registro de lecturas (RF08)."""

from flask import Blueprint, g, jsonify, request

from app.api import PREFIJO
from app.errores import ApiError
from app.esquemas import FiltroContenidosEsquema
from app.extensiones import db
from app.modelos import Consulta, ContenidoEducativo
from app.serializadores import contenido_json
from app.seguridad import requiere_token

bp = Blueprint("contenidos", __name__, url_prefix=f"{PREFIJO}/contenidos")


def _ids_consultados(id_usuario: int) -> set[int]:
    filas = db.session.execute(
        db.select(Consulta.id_contenido).filter_by(id_usuario=id_usuario).distinct()
    )
    return set(filas.scalars())


def _obtener(id_contenido: int) -> ContenidoEducativo:
    contenido = db.session.get(ContenidoEducativo, id_contenido)
    if contenido is None:
        raise ApiError(404, "El contenido no existe.")
    return contenido


@bp.get("")
@requiere_token
def listar():
    """Lecciones con filtro opcional ?categoria= e indicador de si el usuario ya la leyó."""
    filtro = FiltroContenidosEsquema().load(request.args)
    consulta = db.select(ContenidoEducativo).order_by(ContenidoEducativo.id_contenido)
    if filtro.get("categoria"):
        consulta = consulta.where(ContenidoEducativo.categoria == filtro["categoria"])
    leidos = _ids_consultados(g.usuario.id_usuario)
    contenidos = db.session.execute(consulta).scalars().all()
    return jsonify(
        total=len(contenidos),
        leidos=len(leidos),
        contenidos=[contenido_json(c, c.id_contenido in leidos) for c in contenidos],
    )


@bp.get("/<int:id_contenido>")
@requiere_token
def detalle(id_contenido: int):
    contenido = _obtener(id_contenido)
    leido = id_contenido in _ids_consultados(g.usuario.id_usuario)
    return jsonify(contenido=contenido_json(contenido, leido))


@bp.post("/<int:id_contenido>/consultas")
@requiere_token
def registrar_consulta(id_contenido: int):
    """Marca la lección como leída. Si ya estaba, responde 200 sin duplicar (idempotente)."""
    contenido = _obtener(id_contenido)
    if id_contenido in _ids_consultados(g.usuario.id_usuario):
        return jsonify(contenido=contenido_json(contenido, True), nueva=False), 200
    db.session.add(Consulta(id_usuario=g.usuario.id_usuario, id_contenido=id_contenido))
    db.session.commit()
    return jsonify(contenido=contenido_json(contenido, True), nueva=True), 201
