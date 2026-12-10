"""Extensiones compartidas; se inicializan en create_app() para evitar importaciones circulares."""

from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()
