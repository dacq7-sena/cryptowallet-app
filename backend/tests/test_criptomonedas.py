"""Servicios del mercado y actualización de precios."""

from decimal import Decimal

from app.servicios import precios

SERVICIO = {"X-Api-Key": "servicio-de-pruebas"}


def test_listar_es_publico(cliente):
    datos = cliente.get("/api/v1/criptomonedas").get_json()
    assert datos["total"] == 2
    assert datos["criptomonedas"][0] == {
        "id": 1,
        "nombre": "Bitcoin",
        "simbolo": "BTC",
        "precio_usd": 97250.0,
    }


def test_buscar_y_validar_busqueda(cliente):
    assert cliente.get("/api/v1/criptomonedas?buscar=eth").get_json()["total"] == 1
    malo = cliente.get("/api/v1/criptomonedas?buscar=%27%20OR%201%3D1")
    assert malo.status_code == 422


def test_detalle_por_simbolo_sin_importar_mayusculas(cliente):
    assert (
        cliente.get("/api/v1/criptomonedas/btc").get_json()["criptomoneda"]["nombre"] == "Bitcoin"
    )
    assert cliente.get("/api/v1/criptomonedas/XYZ").status_code == 404


def test_actualizar_precios_exige_clave_de_servicio(cliente):
    respuesta = cliente.post("/api/v1/criptomonedas/actualizar-precios", json={})
    assert respuesta.status_code == 403


def test_actualizar_precios_manual(cliente):
    respuesta = cliente.post(
        "/api/v1/criptomonedas/actualizar-precios",
        json={"precios": {"BTC": 98000.5, "DOGE": 0.4}},
        headers=SERVICIO,
    )
    datos = respuesta.get_json()
    assert respuesta.status_code == 200
    assert datos == {"fuente": "manual", "actualizados": ["BTC"], "desconocidos": ["DOGE"]}
    assert (
        cliente.get("/api/v1/criptomonedas/BTC").get_json()["criptomoneda"]["precio_usd"]
        == 98000.5
    )


def test_actualizar_precios_rechaza_valores_negativos(cliente):
    respuesta = cliente.post(
        "/api/v1/criptomonedas/actualizar-precios", json={"precios": {"BTC": -1}}, headers=SERVICIO
    )
    assert respuesta.status_code == 422


def test_actualizar_precios_desde_coingecko(cliente, monkeypatch):
    # Se reemplaza la consulta externa para que la prueba no dependa de internet.
    monkeypatch.setattr(precios, "consultar_coingecko", lambda: {"ETH": Decimal("3700")})
    from app.api import criptomonedas

    monkeypatch.setattr(criptomonedas, "consultar_coingecko", precios.consultar_coingecko)
    datos = cliente.post("/api/v1/criptomonedas/actualizar-precios", headers=SERVICIO).get_json()
    assert datos["fuente"] == "coingecko" and datos["actualizados"] == ["ETH"]


def test_coingecko_caido_responde_502(cliente, monkeypatch):
    def fallar():
        raise precios.ServicioExternoNoDisponible("sin conexión")

    from app.api import criptomonedas

    monkeypatch.setattr(criptomonedas, "consultar_coingecko", fallar)
    respuesta = cliente.post("/api/v1/criptomonedas/actualizar-precios", headers=SERVICIO)
    assert respuesta.status_code == 502
