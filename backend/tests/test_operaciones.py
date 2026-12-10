"""Servicios de compra, venta, historial y portafolio."""

from datetime import date, datetime, timedelta

import pytest

from app.extensiones import db
from app.modelos import Operacion
from tests.conftest import registrar


def operar(cliente, auth, tipo="COMPRA", cantidad=0.005, simbolo="BTC"):
    return cliente.post(
        "/api/v1/operaciones",
        json={"simbolo": simbolo, "tipo": tipo, "cantidad": cantidad},
        headers=auth,
    )


def test_compra_crea_recurso_y_descuenta_saldo(cliente, auth):
    respuesta = operar(cliente, auth)
    datos = respuesta.get_json()
    assert respuesta.status_code == 201
    assert respuesta.headers["Location"] == f"/api/v1/operaciones/{datos['operacion']['id']}"
    assert datos["operacion"]["total_usd"] == 486.25
    assert datos["saldo_disponible_usd"] == 9513.75


def test_venta_y_portafolio(cliente, auth):
    operar(cliente, auth, cantidad=0.02)
    operar(cliente, auth, tipo="VENTA", cantidad=0.005)
    portafolio = cliente.get("/api/v1/portafolio", headers=auth).get_json()
    assert portafolio["posiciones"][0]["cantidad"] == 0.015
    assert portafolio["posiciones"][0]["porcentaje"] == 100.0
    assert portafolio["patrimonio_total_usd"] == 10000.0
    assert portafolio["ganancia_usd"] == 0.0


@pytest.mark.parametrize(
    "cuerpo, campo",
    [
        ({"simbolo": "BTC", "tipo": "REGALO", "cantidad": 1}, "tipo"),
        ({"simbolo": "BTC", "tipo": "COMPRA", "cantidad": "abc"}, "cantidad"),
        ({"simbolo": "BTC", "tipo": "COMPRA", "cantidad": -0.5}, "cantidad"),
        ({"simbolo": "BTC", "tipo": "COMPRA", "cantidad": 0}, "cantidad"),
        ({"simbolo": "BTC", "tipo": "COMPRA", "cantidad": 0.123456789}, "cantidad"),
        ({"simbolo": "BTC", "tipo": "COMPRA", "cantidad": 2000000000}, "cantidad"),
        ({"simbolo": "BTC", "tipo": "COMPRA", "cantidad": "NaN"}, "cantidad"),
        ({"simbolo": "B$", "tipo": "COMPRA", "cantidad": 1}, "simbolo"),
        ({"tipo": "COMPRA", "cantidad": 1}, "simbolo"),
    ],
)
def test_validaciones_de_la_operacion(cliente, auth, cuerpo, campo):
    respuesta = cliente.post("/api/v1/operaciones", json=cuerpo, headers=auth)
    assert respuesta.status_code == 422
    assert campo in respuesta.get_json()["error"]["detalles"]


def test_reglas_de_negocio(cliente, auth):
    sin_saldo = operar(cliente, auth, cantidad=1)
    sin_tenencia = operar(cliente, auth, tipo="VENTA", cantidad=1)
    assert (
        sin_saldo.status_code == 422
        and "Saldo insuficiente" in sin_saldo.get_json()["error"]["mensaje"]
    )
    assert (
        sin_tenencia.status_code == 422
        and "No puede vender" in sin_tenencia.get_json()["error"]["mensaje"]
    )
    assert operar(cliente, auth, simbolo="XYZ").status_code == 404


def test_operaciones_requieren_token(cliente):
    assert cliente.post("/api/v1/operaciones", json={}).status_code == 401
    assert cliente.get("/api/v1/operaciones").status_code == 401


@pytest.fixture
def tres_operaciones(cliente, auth):
    """Compras del 1, 10 y 20 de noviembre de 2026 y una venta del 20."""
    for _ in range(3):
        operar(cliente, auth, cantidad=0.001)
    operar(cliente, auth, tipo="VENTA", cantidad=0.001)
    fechas = [datetime(2026, 11, d, 9, 0) for d in (1, 10, 20, 20)]
    for operacion, fecha in zip(db.session.execute(db.select(Operacion)).scalars(), fechas):
        operacion.fecha = fecha
    db.session.commit()


def test_historial_filtros_y_paginacion(cliente, auth, tres_operaciones):
    todo = cliente.get("/api/v1/operaciones?por_pagina=3", headers=auth).get_json()
    assert (todo["total"], todo["total_paginas"], len(todo["operaciones"])) == (4, 2, 3)
    assert todo["operaciones"][0]["fecha"].startswith("2026-11-20")
    rango = cliente.get("/api/v1/operaciones?desde=2026-11-05&hasta=2026-11-10", headers=auth)
    assert rango.get_json()["total"] == 1
    ventas = cliente.get("/api/v1/operaciones?tipo=VENTA", headers=auth).get_json()
    assert ventas["total"] == 1


@pytest.mark.parametrize(
    "consulta, campo",
    [
        ("desde=2026-02-30", "desde"),
        ("hasta=hoy", "hasta"),
        (f"desde={date.today() + timedelta(days=1)}", "desde"),
        ("desde=2026-11-20&hasta=2026-11-01", "hasta"),
        ("pagina=0", "pagina"),
        ("por_pagina=100", "por_pagina"),
        ("orden=fecha", "orden"),
    ],
)
def test_validaciones_del_historial(cliente, auth, consulta, campo):
    respuesta = cliente.get(f"/api/v1/operaciones?{consulta}", headers=auth)
    assert respuesta.status_code == 422
    assert campo in respuesta.get_json()["error"]["detalles"]


def test_no_se_ven_operaciones_de_otro_usuario(cliente, auth):
    id_operacion = operar(cliente, auth).get_json()["operacion"]["id"]
    otro = registrar(cliente, correo="otro@correo.com").get_json()["token"]
    ajena = cliente.get(
        f"/api/v1/operaciones/{id_operacion}", headers={"Authorization": f"Bearer {otro}"}
    )
    propia = cliente.get(f"/api/v1/operaciones/{id_operacion}", headers=auth)
    assert ajena.status_code == 404 and propia.status_code == 200
