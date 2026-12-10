"""Servicio del portafolio del usuario autenticado (RF06)."""

from flask import Blueprint, g, jsonify

from app.api import PREFIJO
from app.serializadores import cantidad, usd
from app.seguridad import requiere_token
from app.servicios.simulador import resumir_portafolio

bp = Blueprint("portafolio", __name__, url_prefix=f"{PREFIJO}/portafolio")


@bp.get("")
@requiere_token
def ver_portafolio():
    """Saldo, valor en criptomonedas, patrimonio, ganancia y posiciones a precio actual."""
    resumen = resumir_portafolio(g.usuario)
    valor_total = resumen.valor_criptomonedas
    posiciones = [
        {
            "simbolo": p.criptomoneda.simbolo,
            "nombre": p.criptomoneda.nombre,
            "cantidad": cantidad(p.cantidad),
            "precio_usd": cantidad(p.criptomoneda.precio_actual),
            "valor_usd": usd(p.valor_usd),
            # Participación de la posición dentro del valor en criptomonedas.
            "porcentaje": round(float(p.valor_usd / valor_total * 100), 1) if valor_total else 0,
        }
        for p in resumen.posiciones
    ]
    return jsonify(
        saldo_disponible_usd=usd(resumen.saldo_disponible),
        valor_criptomonedas_usd=usd(resumen.valor_criptomonedas),
        patrimonio_total_usd=usd(resumen.patrimonio_total),
        ganancia_usd=usd(resumen.ganancia),
        rentabilidad_porcentaje=float(resumen.rentabilidad_porcentaje),
        posiciones=posiciones,
    )
