"""Conversión de los modelos a diccionarios JSON que devuelve la API.

Los montos en USD se redondean a 2 decimales y las cantidades de criptomoneda conservan
hasta 8. Las fechas usan el formato ISO 8601 (2026-12-10T09:30:00).
"""

from decimal import ROUND_HALF_UP, Decimal

from app.modelos import ContenidoEducativo, Criptomoneda, Operacion, Usuario

CENTAVO = Decimal("0.01")


def usd(valor: Decimal) -> float:
    return float(Decimal(valor).quantize(CENTAVO, ROUND_HALF_UP))


def cantidad(valor: Decimal) -> float:
    return float(Decimal(valor).normalize())


def usuario_json(usuario: Usuario) -> dict:
    # La contraseña nunca se incluye en las respuestas.
    return {
        "id": usuario.id_usuario,
        "nombre": usuario.nombre,
        "correo": usuario.correo,
        "saldo_educativo": usd(usuario.saldo_educativo),
        "fecha_registro": usuario.fecha_registro.isoformat(timespec="seconds"),
    }


def criptomoneda_json(cripto: Criptomoneda) -> dict:
    return {
        "id": cripto.id_cripto,
        "nombre": cripto.nombre,
        "simbolo": cripto.simbolo,
        "precio_usd": cantidad(cripto.precio_actual),
    }


def operacion_json(operacion: Operacion) -> dict:
    return {
        "id": operacion.id_operacion,
        "tipo": operacion.tipo,
        "simbolo": operacion.criptomoneda.simbolo,
        "cantidad": cantidad(operacion.cantidad),
        "precio_unitario_usd": cantidad(operacion.precio_unitario),
        "total_usd": usd(operacion.total_usd),
        "fecha": operacion.fecha.isoformat(timespec="seconds"),
    }


def contenido_json(contenido: ContenidoEducativo, consultado: bool | None = None) -> dict:
    datos = {
        "id": contenido.id_contenido,
        "titulo": contenido.titulo,
        "descripcion": contenido.descripcion,
        "categoria": contenido.categoria,
    }
    if consultado is not None:
        datos["consultado"] = consultado
    return datos
