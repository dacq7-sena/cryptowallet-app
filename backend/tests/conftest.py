"""Configuración común: aplicación con SQLite en memoria, datos base y cliente con token."""

from decimal import Decimal

import pytest

from app import create_app
from app.config import ConfigPruebas
from app.extensiones import db
from app.modelos import ContenidoEducativo, Criptomoneda

CORREO = "laura@correo.com"
CONTRASENA = "Clave2026"


@pytest.fixture
def app():
    aplicacion = create_app(ConfigPruebas)
    with aplicacion.app_context():
        db.create_all()
        db.session.add_all(
            [
                Criptomoneda(nombre="Bitcoin", simbolo="BTC", precio_actual=Decimal("97250")),
                Criptomoneda(nombre="Ethereum", simbolo="ETH", precio_actual=Decimal("3610.5")),
                ContenidoEducativo(titulo="¿Qué es una criptomoneda?", descripcion="Básico."),
                ContenidoEducativo(
                    titulo="Wallets y seguridad", descripcion="Llaves.", categoria="INTERMEDIO"
                ),
            ]
        )
        db.session.commit()
        yield aplicacion
        db.session.remove()
        db.drop_all()


@pytest.fixture
def cliente(app):
    return app.test_client()


def registrar(cliente, **cambios):
    datos = {"nombre": "Laura Gómez", "correo": CORREO, "contrasena": CONTRASENA}
    datos.update(cambios)
    return cliente.post("/api/v1/auth/registro", json=datos)


@pytest.fixture
def token(cliente):
    return registrar(cliente).get_json()["token"]


@pytest.fixture
def auth(token):
    """Encabezado de autorización listo para usar."""
    return {"Authorization": f"Bearer {token}"}
