"""Servicios del mercado: catálogo, detalle y actualización de precios (RF03 y RF04)."""

from flask import Blueprint, jsonify, request

from app.api import PREFIJO
from app.errores import ApiError
from app.esquemas import ActualizarPreciosEsquema, FiltroCriptomonedasEsquema
from app.extensiones import db
from app.modelos import Criptomoneda
from app.serializadores import criptomoneda_json
from app.seguridad import requiere_clave_servicio
from app.servicios.precios import ServicioExternoNoDisponible, aplicar_precios, consultar_coingecko

bp = Blueprint("criptomonedas", __name__, url_prefix=f"{PREFIJO}/criptomonedas")


def buscar_por_simbolo(simbolo: str) -> Criptomoneda:
    cripto = db.session.execute(
        db.select(Criptomoneda).filter_by(simbolo=simbolo.upper())
    ).scalar_one_or_none()
    if cripto is None:
        raise ApiError(404, f"No existe la criptomoneda {simbolo.upper()}.")
    return cripto


@bp.get("")
def listar():
    """Catálogo con precios. Público: no requiere token. Filtro opcional ?buscar=bit."""
    filtro = FiltroCriptomonedasEsquema().load(request.args)
    consulta = db.select(Criptomoneda).order_by(Criptomoneda.id_cripto)
    if filtro.get("buscar"):
        patron = f"%{filtro['buscar']}%"
        consulta = consulta.where(
            Criptomoneda.nombre.ilike(patron) | Criptomoneda.simbolo.ilike(patron)
        )
    criptos = db.session.execute(consulta).scalars().all()
    return jsonify(total=len(criptos), criptomonedas=[criptomoneda_json(c) for c in criptos])


@bp.get("/<simbolo>")
def detalle(simbolo: str):
    """Detalle de una criptomoneda por su símbolo (BTC, ETH, ...)."""
    return jsonify(criptomoneda=criptomoneda_json(buscar_por_simbolo(simbolo)))


@bp.post("/actualizar-precios")
@requiere_clave_servicio
def actualizar_precios():
    """Servicio interno (X-Api-Key): actualiza precios desde CoinGecko o con valores manuales.

    Pensado para ejecutarse de forma programada (por ejemplo, cada minuto con cron).
    """
    datos = ActualizarPreciosEsquema().load(request.get_json(silent=True) or {})
    if datos.get("precios"):
        precios, fuente = datos["precios"], "manual"
    else:
        try:
            precios, fuente = consultar_coingecko(), "coingecko"
        except ServicioExternoNoDisponible:
            raise ApiError(502, "No fue posible consultar CoinGecko. Intente más tarde.")
    actualizados, desconocidos = aplicar_precios(precios)
    return jsonify(fuente=fuente, actualizados=actualizados, desconocidos=desconocidos)
