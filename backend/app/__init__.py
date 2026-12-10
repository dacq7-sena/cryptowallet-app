"""Back-end de CryptoWallet Educativa (Flask): API REST y entrega del front-end.

Uso:
    flask --app app run --debug
Aplicación web: http://127.0.0.1:5000/  ·  Documentación de la API: http://127.0.0.1:5000/docs
"""

from flask import Flask, request

from app.config import Config
from app.errores import registrar_manejadores
from app.extensiones import db


def create_app(configuracion: type = Config) -> Flask:
    """Crea la aplicación (patrón Application Factory) y registra los servicios."""
    app = Flask(__name__)
    app.config.from_object(configuracion)
    app.json.ensure_ascii = False  # tildes y ñ legibles en las respuestas
    app.json.sort_keys = False  # conserva el orden de los campos
    db.init_app(app)

    from app import web
    from app.api import auth, contenidos, criptomonedas, operaciones, portafolio, salud, usuarios

    modulos = (auth, usuarios, criptomonedas, portafolio, operaciones, contenidos, salud, web)
    for modulo in modulos:
        app.register_blueprint(modulo.bp)

    registrar_manejadores(app)
    _configurar_cors(app)

    from app.comandos import registrar_comandos

    registrar_comandos(app)
    return app


def _configurar_cors(app: Flask) -> None:
    """Permite que el front-end en React (otro origen) consuma la API desde el navegador."""
    permitidos = {o.strip() for o in app.config["ORIGENES_PERMITIDOS"].split(",") if o.strip()}

    @app.after_request
    def agregar_encabezados(respuesta):
        origen = request.headers.get("Origin")
        if origen in permitidos:
            respuesta.headers["Access-Control-Allow-Origin"] = origen
            respuesta.headers["Vary"] = "Origin"
            respuesta.headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type"
            respuesta.headers["Access-Control-Allow-Methods"] = "GET, POST, PATCH, DELETE, OPTIONS"
        return respuesta
