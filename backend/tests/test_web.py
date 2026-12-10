"""Pruebas de la entrega del front-end compilado en la raíz del servidor."""

import pytest

from app import create_app
from app.config import ConfigPruebas
from app.extensiones import db


@pytest.fixture
def cliente_con_build(tmp_path):
    (tmp_path / "index.html").write_text(
        "<!doctype html><title>CryptoWallet Educativa</title><div id=root></div>", encoding="utf-8"
    )

    class Config(ConfigPruebas):
        FRONTEND_DIST = str(tmp_path)

    app = create_app(Config)
    with app.app_context():
        db.create_all()
        yield app.test_client()
        db.drop_all()


@pytest.fixture
def cliente_sin_build(tmp_path):
    class Config(ConfigPruebas):
        FRONTEND_DIST = str(tmp_path / "no-existe")

    app = create_app(Config)
    with app.app_context():
        yield app.test_client()


def test_sirve_el_front_end_compilado_en_la_raiz(cliente_con_build):
    respuesta = cliente_con_build.get("/")
    assert respuesta.status_code == 200
    assert respuesta.mimetype == "text/html"
    assert b"CryptoWallet Educativa" in respuesta.data
    assert respuesta.headers["Cache-Control"] == "no-cache"


def test_la_api_sigue_respondiendo_junto_al_front_end(cliente_con_build):
    respuesta = cliente_con_build.get("/api/v1/salud")
    assert respuesta.status_code == 200
    assert respuesta.get_json()["estado"] == "ok"


def test_avisa_si_el_front_end_no_esta_compilado(cliente_sin_build):
    respuesta = cliente_sin_build.get("/")
    assert respuesta.status_code == 503
    assert b"npm run build" in respuesta.data


def test_comando_actualizar_precios(monkeypatch):
    from decimal import Decimal

    from app import comandos
    from app.modelos import Criptomoneda

    app = create_app(ConfigPruebas)
    with app.app_context():
        db.create_all()
        db.session.add(Criptomoneda(nombre="Bitcoin", simbolo="BTC", precio_actual=Decimal("1")))
        db.session.commit()
        monkeypatch.setattr(comandos, "consultar_coingecko", lambda: {"BTC": Decimal("98000")})
        resultado = app.test_cli_runner().invoke(args=["actualizar-precios"])
        assert "Precios actualizados: BTC." in resultado.output
        assert db.session.execute(db.select(Criptomoneda)).scalar_one().precio_actual == 98000
        db.drop_all()


def test_comando_actualizar_precios_sin_conexion(monkeypatch):
    from app import comandos
    from app.servicios.precios import ServicioExternoNoDisponible

    def falla():
        raise ServicioExternoNoDisponible("sin red")

    app = create_app(ConfigPruebas)
    monkeypatch.setattr(comandos, "consultar_coingecko", falla)
    resultado = app.test_cli_runner().invoke(args=["actualizar-precios"])
    assert resultado.exit_code != 0
    assert "No fue posible consultar CoinGecko" in resultado.output
