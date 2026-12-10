"""Actualización de precios desde la API pública de CoinGecko."""

import json
from decimal import Decimal
from urllib.error import URLError
from urllib.request import Request, urlopen

from app.extensiones import db
from app.modelos import Criptomoneda

URL_COINGECKO = "https://api.coingecko.com/api/v3/simple/price"
TIEMPO_MAXIMO_S = 8

# Relación entre el símbolo de la base de datos y el identificador de CoinGecko.
IDS_COINGECKO = {
    "BTC": "bitcoin",
    "ETH": "ethereum",
    "SOL": "solana",
    "ADA": "cardano",
    "USDT": "tether",
}


class ServicioExternoNoDisponible(Exception):
    """CoinGecko no respondió o respondió con un formato inesperado."""


def consultar_coingecko() -> dict[str, Decimal]:
    """Devuelve {"BTC": Decimal(...), ...} con los precios actuales en USD."""
    ids = ",".join(IDS_COINGECKO.values())
    peticion = Request(
        f"{URL_COINGECKO}?ids={ids}&vs_currencies=usd",
        headers={"Accept": "application/json", "User-Agent": "CryptoWalletEducativa/1.0"},
    )
    try:
        with urlopen(peticion, timeout=TIEMPO_MAXIMO_S) as respuesta:
            datos = json.loads(respuesta.read())
    except (URLError, TimeoutError, ValueError) as error:
        raise ServicioExternoNoDisponible(str(error)) from error
    precios = {}
    for simbolo, id_externo in IDS_COINGECKO.items():
        usd = datos.get(id_externo, {}).get("usd")
        if usd is not None:
            precios[simbolo] = Decimal(str(usd))
    if not precios:
        raise ServicioExternoNoDisponible("La respuesta no trajo precios.")
    return precios


def aplicar_precios(precios: dict[str, Decimal]) -> tuple[list[str], list[str]]:
    """Guarda los precios recibidos. Devuelve (símbolos actualizados, símbolos desconocidos)."""
    actualizados, desconocidos = [], []
    for simbolo, precio in precios.items():
        cripto = db.session.execute(
            db.select(Criptomoneda).filter_by(simbolo=simbolo.upper())
        ).scalar_one_or_none()
        if cripto is None:
            desconocidos.append(simbolo.upper())
            continue
        cripto.precio_actual = precio
        actualizados.append(cripto.simbolo)
    db.session.commit()
    return actualizados, desconocidos
