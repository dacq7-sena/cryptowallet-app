"""Servicios de registro e inicio de sesión."""

import pytest

from tests.conftest import CONTRASENA, CORREO, registrar


def test_registro_devuelve_token_y_saldo_inicial(cliente):
    respuesta = registrar(cliente)
    datos = respuesta.get_json()
    assert respuesta.status_code == 201
    assert datos["tipo_token"] == "Bearer" and datos["token"]
    assert datos["usuario"]["saldo_educativo"] == 10000.0
    assert "contrasena" not in datos["usuario"]


@pytest.mark.parametrize(
    "cambios, campo",
    [
        ({"nombre": "Al"}, "nombre"),
        ({"nombre": "Diego123"}, "nombre"),
        ({"nombre": "<script>"}, "nombre"),
        ({"correo": "sin-arroba"}, "correo"),
        ({"contrasena": "corta1"}, "contrasena"),
        ({"contrasena": "solamenteletras"}, "contrasena"),
        ({"rol": "ADMIN"}, "rol"),  # campos desconocidos se rechazan
    ],
)
def test_registro_valida_cada_campo(cliente, cambios, campo):
    respuesta = registrar(cliente, **cambios)
    error = respuesta.get_json()["error"]
    assert respuesta.status_code == 422
    assert error["codigo"] == "VALIDACION" and campo in error["detalles"]


def test_registro_sin_campos_obligatorios(cliente):
    respuesta = cliente.post("/api/v1/auth/registro", json={})
    assert respuesta.status_code == 422
    assert set(respuesta.get_json()["error"]["detalles"]) == {"nombre", "correo", "contrasena"}


def test_registro_duplicado_responde_409(cliente):
    registrar(cliente)
    respuesta = registrar(cliente, correo=CORREO.upper())
    assert respuesta.status_code == 409
    assert respuesta.get_json()["error"]["codigo"] == "CONFLICTO"


def test_cuerpo_que_no_es_json(cliente):
    respuesta = cliente.post("/api/v1/auth/registro", data="nombre=Laura")
    assert respuesta.status_code == 415


def test_json_mal_formado(cliente):
    respuesta = cliente.post(
        "/api/v1/auth/registro", data="{malo", content_type="application/json"
    )
    assert respuesta.status_code == 400


def test_login_correcto_e_incorrecto(cliente):
    registrar(cliente)
    bien = cliente.post("/api/v1/auth/login", json={"correo": CORREO, "contrasena": CONTRASENA})
    mal = cliente.post("/api/v1/auth/login", json={"correo": CORREO, "contrasena": "Otra2026"})
    assert bien.status_code == 200 and bien.get_json()["token"]
    assert mal.status_code == 401
    assert mal.get_json()["error"]["mensaje"] == "Correo o contraseña incorrectos."
