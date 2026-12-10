"""Servicios del perfil y control de acceso con token."""

from tests.conftest import CONTRASENA


def test_perfil_sin_token(cliente):
    respuesta = cliente.get("/api/v1/usuarios/me")
    assert respuesta.status_code == 401
    assert respuesta.get_json()["error"]["codigo"] == "NO_AUTENTICADO"


def test_token_alterado(cliente, token):
    respuesta = cliente.get("/api/v1/usuarios/me", headers={"Authorization": f"Bearer {token}x"})
    assert respuesta.status_code == 401
    assert "no es válido" in respuesta.get_json()["error"]["mensaje"]


def test_token_expirado(cliente, token, app):
    app.config["HORAS_TOKEN"] = -1  # cualquier token ya está vencido
    respuesta = cliente.get("/api/v1/usuarios/me", headers={"Authorization": f"Bearer {token}"})
    assert respuesta.status_code == 401
    assert "expiró" in respuesta.get_json()["error"]["mensaje"]


def test_ver_y_actualizar_perfil(cliente, auth):
    assert cliente.get("/api/v1/usuarios/me", headers=auth).get_json()["usuario"]["id"] == 1
    respuesta = cliente.patch(
        "/api/v1/usuarios/me", json={"nombre": "  Laura Ríos  "}, headers=auth
    )
    assert respuesta.status_code == 200
    assert respuesta.get_json()["usuario"]["nombre"] == "Laura Ríos"


def test_actualizar_perfil_no_permite_cambiar_saldo(cliente, auth):
    respuesta = cliente.patch(
        "/api/v1/usuarios/me", json={"nombre": "Laura", "saldo_educativo": 999999}, headers=auth
    )
    assert respuesta.status_code == 422
    assert "saldo_educativo" in respuesta.get_json()["error"]["detalles"]


def test_eliminar_cuenta_pide_contrasena(cliente, auth):
    mal = cliente.delete("/api/v1/usuarios/me", json={"contrasena": "Otra2026"}, headers=auth)
    assert mal.status_code == 403
    bien = cliente.delete("/api/v1/usuarios/me", json={"contrasena": CONTRASENA}, headers=auth)
    assert bien.status_code == 204
    assert cliente.get("/api/v1/usuarios/me", headers=auth).status_code == 401
