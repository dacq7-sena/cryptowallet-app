"""Entrega del front-end en React desde el mismo servidor de la API.

En producción, `npm run build` genera frontend/dist/index.html (un solo archivo con todo el
JavaScript y el CSS). Este blueprint lo sirve en la raíz "/", de modo que la aplicación web y
la API comparten el mismo origen y no se necesita CORS. La navegación interna usa rutas con
"#" (HashRouter), así que el servidor solo debe entregar index.html.
"""

from pathlib import Path

from flask import Blueprint, current_app, send_from_directory

bp = Blueprint("web", __name__)

MENSAJE_SIN_COMPILAR = (
    "<h1>CryptoWallet Educativa</h1>"
    "<p>El front-end aún no está compilado. Ejecute <code>npm run build</code> en la carpeta "
    "<code>frontend</code> o use el servidor de desarrollo de Vite "
    "(<code>npm run dev</code>).</p><p>La API está disponible en "
    '<a href="/docs">/docs</a>.</p>'
)


def carpeta_frontend() -> Path:
    """Carpeta del build del front-end (configurable con FRONTEND_DIST)."""
    return Path(current_app.config["FRONTEND_DIST"]).resolve()


@bp.get("/")
def inicio():
    """Página principal: la aplicación web compilada o un aviso si falta compilarla."""
    carpeta = carpeta_frontend()
    if not (carpeta / "index.html").is_file():
        return MENSAJE_SIN_COMPILAR, 503
    respuesta = send_from_directory(carpeta, "index.html")
    # index.html cambia en cada versión: el navegador debe revalidarlo siempre.
    respuesta.headers["Cache-Control"] = "no-cache"
    return respuesta


@bp.get("/favicon.svg")
def icono():
    """Ícono de la pestaña, si el build lo incluye."""
    return send_from_directory(carpeta_frontend(), "favicon.svg")
