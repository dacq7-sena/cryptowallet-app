"""Salud, documentación, errores generales y CORS."""

from pathlib import Path

import yaml
from openapi_spec_validator import validate

RAIZ = Path(__file__).resolve().parent.parent


def test_salud(cliente):
    respuesta = cliente.get("/api/v1/salud")
    assert respuesta.status_code == 200 and respuesta.get_json()["base_datos"] == "disponible"


def test_especificacion_openapi_valida(cliente):
    especificacion = yaml.safe_load(cliente.get("/api/v1/openapi.yaml").data)
    validate(especificacion)
    assert cliente.get("/docs").status_code == 200


def test_todas_las_rutas_estan_documentadas(app):
    """Cada servicio registrado en Flask debe aparecer en openapi.yaml con su método."""
    especificacion = yaml.safe_load((RAIZ / "app" / "openapi.yaml").read_text(encoding="utf-8"))
    documentadas = {
        (metodo.upper(), ruta)
        for ruta, operaciones in especificacion["paths"].items()
        for metodo in operaciones
    }
    for regla in app.url_map.iter_rules():
        if not regla.rule.startswith("/api/v1"):
            continue
        ruta = regla.rule.removeprefix("/api/v1")
        for convertidor in ("int:", "path:"):
            ruta = ruta.replace(f"<{convertidor}", "<")
        ruta = ruta.replace("<", "{").replace(">", "}")
        for metodo in regla.methods - {"HEAD", "OPTIONS"}:
            assert (metodo, ruta) in documentadas, f"Falta documentar {metodo} {ruta}"


def test_errores_en_json(cliente):
    no_existe = cliente.get("/api/v1/no-existe")
    metodo = cliente.put("/api/v1/criptomonedas")
    assert (
        no_existe.status_code == 404 and no_existe.get_json()["error"]["codigo"] == "NO_ENCONTRADO"
    )
    assert (
        metodo.status_code == 405 and metodo.get_json()["error"]["codigo"] == "METODO_NO_PERMITIDO"
    )


def test_cors_solo_para_origen_permitido(cliente):
    permitido = cliente.get("/api/v1/criptomonedas", headers={"Origin": "http://localhost:5173"})
    ajeno = cliente.get("/api/v1/criptomonedas", headers={"Origin": "http://sitio-ajeno.com"})
    assert permitido.headers["Access-Control-Allow-Origin"] == "http://localhost:5173"
    assert "Access-Control-Allow-Origin" not in ajeno.headers
