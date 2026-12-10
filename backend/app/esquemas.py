"""Esquemas de validación de las peticiones (marshmallow).

Cada esquema define qué campos acepta un servicio, de qué tipo son y qué reglas cumplen.
Si los datos no son válidos, marshmallow lanza ValidationError y la API responde 422 con
el detalle por campo (ver errores.py). Los campos desconocidos también se rechazan.
"""

from datetime import date
from decimal import Decimal

from marshmallow import (
    RAISE,
    Schema,
    ValidationError,
    fields,
    pre_load,
    validate,
    validates,
    validates_schema,
)

PATRON_NOMBRE = r"^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ .'-]*$"
PATRON_CONTRASENA = r"^(?=.*[A-Za-zÁÉÍÓÚÑáéíóúñ])(?=.*\d).+$"
PATRON_SIMBOLO = r"^[A-Za-z0-9]{2,10}$"
PATRON_BUSQUEDA = r"^[A-Za-z0-9ÁÉÍÓÚÑáéíóúñ ]*$"
CANTIDAD_MAXIMA = Decimal("1000000000")
CANTIDAD_MINIMA = Decimal("0.00000001")

MSG_REQUERIDO = {"required": "Este campo es obligatorio.", "null": "No puede ser nulo."}


class EsquemaBase(Schema):
    """Configuración común: rechaza campos que el servicio no espera."""

    class Meta:
        unknown = RAISE

    @pre_load
    def limpiar_textos(self, datos, **_kwargs):
        # Quita espacios al inicio y al final de todos los textos recibidos.
        if isinstance(datos, dict):
            return {k: v.strip() if isinstance(v, str) else v for k, v in datos.items()}
        return datos


campo_nombre = fields.String(
    required=True,
    error_messages=MSG_REQUERIDO,
    validate=[
        validate.Length(min=3, max=80, error="Debe tener entre 3 y 80 caracteres."),
        validate.Regexp(PATRON_NOMBRE, error="Solo puede tener letras y espacios."),
    ],
)


class RegistroEsquema(EsquemaBase):
    nombre = campo_nombre
    correo = fields.Email(
        required=True,
        error_messages={**MSG_REQUERIDO, "invalid": "El correo no tiene un formato válido."},
        validate=validate.Length(max=120, error="Máximo 120 caracteres."),
    )
    contrasena = fields.String(
        required=True,
        load_only=True,
        error_messages=MSG_REQUERIDO,
        validate=[
            validate.Length(min=8, max=64, error="Debe tener entre 8 y 64 caracteres."),
            validate.Regexp(PATRON_CONTRASENA, error="Debe tener letras y números."),
        ],
    )


class IngresoEsquema(EsquemaBase):
    correo = fields.String(required=True, error_messages=MSG_REQUERIDO)
    contrasena = fields.String(required=True, load_only=True, error_messages=MSG_REQUERIDO)


class PerfilEsquema(EsquemaBase):
    nombre = campo_nombre


class EliminarCuentaEsquema(EsquemaBase):
    contrasena = fields.String(required=True, load_only=True, error_messages=MSG_REQUERIDO)


class OperacionEsquema(EsquemaBase):
    simbolo = fields.String(
        required=True,
        error_messages=MSG_REQUERIDO,
        validate=validate.Regexp(PATRON_SIMBOLO, error="Símbolo no válido (por ejemplo BTC)."),
    )
    tipo = fields.String(
        required=True,
        error_messages=MSG_REQUERIDO,
        validate=validate.OneOf(["COMPRA", "VENTA"], error="Debe ser COMPRA o VENTA."),
    )
    # as_string=False: se recibe y se devuelve como número; allow_nan=False rechaza NaN.
    cantidad = fields.Decimal(
        required=True,
        allow_nan=False,
        error_messages={**MSG_REQUERIDO, "invalid": "Debe ser un número, por ejemplo 0.005."},
    )

    @validates("cantidad")
    def validar_cantidad(self, valor: Decimal, **_kwargs):
        if valor < CANTIDAD_MINIMA:
            raise ValidationError("Debe ser mayor que cero.")
        if valor > CANTIDAD_MAXIMA:
            raise ValidationError("La cantidad máxima es 1.000.000.000.")
        if valor != valor.quantize(CANTIDAD_MINIMA):
            raise ValidationError("Admite máximo 8 decimales.")


class FiltroOperacionesEsquema(EsquemaBase):
    """Parámetros de consulta del historial (GET)."""

    tipo = fields.String(
        validate=validate.OneOf(["COMPRA", "VENTA"], error="Debe ser COMPRA o VENTA.")
    )
    desde = fields.Date(error_messages={"invalid": "Fecha no válida (use AAAA-MM-DD)."})
    hasta = fields.Date(error_messages={"invalid": "Fecha no válida (use AAAA-MM-DD)."})
    pagina = fields.Integer(
        load_default=1,
        error_messages={"invalid": "Debe ser un número entero."},
        validate=validate.Range(min=1, error="Debe ser 1 o mayor."),
    )
    por_pagina = fields.Integer(
        load_default=10,
        error_messages={"invalid": "Debe ser un número entero."},
        validate=validate.Range(min=1, max=50, error="Debe estar entre 1 y 50."),
    )

    @validates_schema
    def validar_fechas(self, datos, **_kwargs):
        hoy = date.today()
        errores = {}
        for campo in ("desde", "hasta"):
            if datos.get(campo) and datos[campo] > hoy:
                errores[campo] = ["No puede ser una fecha futura."]
        if datos.get("desde") and datos.get("hasta") and datos["desde"] > datos["hasta"]:
            errores.setdefault("hasta", []).append("Debe ser igual o posterior a 'desde'.")
        if errores:
            raise ValidationError(errores)


class FiltroCriptomonedasEsquema(EsquemaBase):
    buscar = fields.String(
        validate=[
            validate.Length(max=20, error="Máximo 20 caracteres."),
            validate.Regexp(PATRON_BUSQUEDA, error="Use solo letras, números y espacios."),
        ]
    )


class FiltroContenidosEsquema(EsquemaBase):
    categoria = fields.String(
        validate=validate.OneOf(
            ["BASICO", "INTERMEDIO", "AVANZADO"], error="Debe ser BASICO, INTERMEDIO o AVANZADO."
        )
    )


class ActualizarPreciosEsquema(EsquemaBase):
    """Precios manuales opcionales: {"precios": {"BTC": 97000.5}}. Sin cuerpo, usa CoinGecko."""

    precios = fields.Dict(
        keys=fields.String(validate=validate.Regexp(PATRON_SIMBOLO, error="Símbolo no válido.")),
        values=fields.Decimal(
            allow_nan=False,
            validate=validate.Range(min=0, min_inclusive=False, error="Debe ser mayor que 0."),
        ),
    )
