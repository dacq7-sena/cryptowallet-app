"""Servicios de compra y venta simulada e historial (RF05 y RF07)."""

from datetime import datetime, time, timedelta
from math import ceil

from flask import Blueprint, g, jsonify, request, url_for

from app.api import PREFIJO, cuerpo_json
from app.api.criptomonedas import buscar_por_simbolo
from app.errores import ApiError
from app.esquemas import FiltroOperacionesEsquema, OperacionEsquema
from app.extensiones import db
from app.modelos import Operacion
from app.serializadores import operacion_json, usd
from app.seguridad import requiere_token
from app.servicios.simulador import OperacionInvalida, comprar, vender

bp = Blueprint("operaciones", __name__, url_prefix=f"{PREFIJO}/operaciones")


@bp.post("")
@requiere_token
def crear_operacion():
    """Registra una compra o venta al precio actual. Devuelve la operación y el nuevo saldo."""
    datos = OperacionEsquema().load(cuerpo_json())
    cripto = buscar_por_simbolo(datos["simbolo"])
    ejecutar = comprar if datos["tipo"] == "COMPRA" else vender
    try:
        operacion = ejecutar(g.usuario.id_usuario, cripto.id_cripto, datos["cantidad"])
    except OperacionInvalida as error:
        # Regla de negocio incumplida (saldo insuficiente, vender más de lo que se tiene).
        raise ApiError(422, str(error))
    respuesta = jsonify(
        operacion=operacion_json(operacion), saldo_disponible_usd=usd(g.usuario.saldo_educativo)
    )
    # Encabezado Location: dirección del recurso creado (buena práctica REST).
    respuesta.headers["Location"] = url_for(
        "operaciones.ver_operacion", id_operacion=operacion.id_operacion
    )
    return respuesta, 201


@bp.get("")
@requiere_token
def listar_operaciones():
    """Historial paginado con filtros opcionales: tipo, desde, hasta, pagina, por_pagina."""
    filtro = FiltroOperacionesEsquema().load(request.args)
    consulta = db.select(Operacion).filter_by(id_usuario=g.usuario.id_usuario)
    if filtro.get("tipo"):
        consulta = consulta.where(Operacion.tipo == filtro["tipo"])
    if filtro.get("desde"):
        consulta = consulta.where(Operacion.fecha >= datetime.combine(filtro["desde"], time.min))
    if filtro.get("hasta"):
        dia_siguiente = datetime.combine(filtro["hasta"] + timedelta(days=1), time.min)
        consulta = consulta.where(Operacion.fecha < dia_siguiente)

    total = db.session.execute(
        db.select(db.func.count()).select_from(consulta.subquery())
    ).scalar_one()
    pagina, por_pagina = filtro["pagina"], filtro["por_pagina"]
    operaciones = (
        db.session.execute(
            consulta.order_by(Operacion.fecha.desc(), Operacion.id_operacion.desc())
            .limit(por_pagina)
            .offset((pagina - 1) * por_pagina)
        )
        .scalars()
        .all()
    )
    return jsonify(
        total=total,
        pagina=pagina,
        por_pagina=por_pagina,
        total_paginas=max(1, ceil(total / por_pagina)),
        operaciones=[operacion_json(o) for o in operaciones],
    )


@bp.get("/<int:id_operacion>")
@requiere_token
def ver_operacion(id_operacion: int):
    """Detalle de una operación propia. Las de otros usuarios responden 404."""
    operacion = db.session.get(Operacion, id_operacion)
    if operacion is None or operacion.id_usuario != g.usuario.id_usuario:
        raise ApiError(404, "La operación no existe.")
    return jsonify(operacion=operacion_json(operacion))
