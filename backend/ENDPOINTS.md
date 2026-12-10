# ENDPOINTS – API REST de CryptoWallet Educativa

**URL base (local):** `http://127.0.0.1:5000/api/v1`
**Documentación interactiva:** `http://127.0.0.1:5000/docs` (Swagger UI)
**Repositorio:** https://github.com/dacq7-sena/cryptowallet-api

**Autenticación:**
- **Token:** encabezado `Authorization: Bearer <token>`. El token se obtiene en `POST /auth/login`.
- **X-Api-Key:** encabezado `X-Api-Key: <CLAVE_SERVICIO del .env>`. Solo lo usa el servicio interno de actualización de precios.

Todas las peticiones con cuerpo usan `Content-Type: application/json`.

## Sistema

| # | Método | Endpoint | Autenticación | Requisito | Descripción | Cuerpo de ejemplo | Códigos |
|---|---|---|---|---|---|---|---|
| 1 | `GET` | `/salud` | No | — | Estado de la API y de la base de datos | — | 200, 503 |
| 2 | `GET` | `/openapi.yaml` | No | — | Especificación OpenAPI 3 | — | 200 |

## Autenticación

| # | Método | Endpoint | Autenticación | Requisito | Descripción | Cuerpo de ejemplo | Códigos |
|---|---|---|---|---|---|---|---|
| 3 | `POST` | `/auth/registro` | No | RF01 | Registrar usuario con USD 10.000 y portafolio vacío; devuelve token | `{"nombre": "Diego Correa", "correo": "diego@correo.com", "contrasena": "Clave2026"}` | 201, 409, 415, 422 |
| 4 | `POST` | `/auth/login` | No | RF02 | Iniciar sesión; devuelve token (vence en 8 h) | `{"correo": "laura.gomez@correo.com", "contrasena": "Demo2026"}` | 200, 401, 415, 422 |

## Usuarios

| # | Método | Endpoint | Autenticación | Requisito | Descripción | Cuerpo de ejemplo | Códigos |
|---|---|---|---|---|---|---|---|
| 5 | `GET` | `/usuarios/me` | Token | RF02 | Ver mi perfil | — | 200, 401 |
| 6 | `PATCH` | `/usuarios/me` | Token | RF01 | Actualizar mi nombre | `{"nombre": "Diego Alejandro Correa"}` | 200, 401, 422 |
| 7 | `DELETE` | `/usuarios/me` | Token | RF01 | Eliminar mi cuenta (pide la contraseña) | `{"contrasena": "Clave2026"}` | 204, 401, 403, 422 |

## Criptomonedas

| # | Método | Endpoint | Autenticación | Requisito | Descripción | Cuerpo de ejemplo | Códigos |
|---|---|---|---|---|---|---|---|
| 8 | `GET` | `/criptomonedas?buscar=bit` | No | RF03 | Listar criptomonedas; `buscar` es opcional | — | 200, 422 |
| 9 | `GET` | `/criptomonedas/{simbolo}` | No | RF04 | Ver una criptomoneda (BTC, ETH, SOL, ADA, USDT) | — | 200, 404 |
| 10 | `POST` | `/criptomonedas/actualizar-precios` | X-Api-Key | RF03 | Actualizar precios desde CoinGecko o con valores manuales (servicio interno) | `{"precios": {"SOL": 215.8}}  (opcional)` | 200, 403, 422, 502 |

## Portafolio

| # | Método | Endpoint | Autenticación | Requisito | Descripción | Cuerpo de ejemplo | Códigos |
|---|---|---|---|---|---|---|---|
| 11 | `GET` | `/portafolio` | Token | RF06 | Saldo, valor en criptomonedas, patrimonio, ganancia y posiciones | — | 200, 401 |

## Operaciones

| # | Método | Endpoint | Autenticación | Requisito | Descripción | Cuerpo de ejemplo | Códigos |
|---|---|---|---|---|---|---|---|
| 12 | `POST` | `/operaciones` | Token | RF05 | Comprar o vender al precio actual | `{"simbolo": "BTC", "tipo": "COMPRA", "cantidad": 0.005}` | 201, 401, 404, 422 |
| 13 | `GET` | `/operaciones?tipo=COMPRA&desde=2026-11-01&hasta=2026-11-30&pagina=1&por_pagina=10` | Token | RF07 | Historial con filtros opcionales y paginación | — | 200, 401, 422 |
| 14 | `GET` | `/operaciones/{id_operacion}` | Token | RF07 | Ver una operación propia | — | 200, 401, 404 |

## Contenidos

| # | Método | Endpoint | Autenticación | Requisito | Descripción | Cuerpo de ejemplo | Códigos |
|---|---|---|---|---|---|---|---|
| 15 | `GET` | `/contenidos?categoria=BASICO` | Token | RF08 | Listar lecciones; `categoria` es opcional (BASICO, INTERMEDIO, AVANZADO) | — | 200, 401, 422 |
| 16 | `GET` | `/contenidos/{id_contenido}` | Token | RF08 | Ver una lección | — | 200, 401, 404 |
| 17 | `POST` | `/contenidos/{id_contenido}/consultas` | Token | RF08 | Marcar una lección como leída (idempotente) | — | 201, 200, 401, 404 |

## URL completas

    GET     http://127.0.0.1:5000/api/v1/salud
    GET     http://127.0.0.1:5000/api/v1/openapi.yaml
    POST    http://127.0.0.1:5000/api/v1/auth/registro
    POST    http://127.0.0.1:5000/api/v1/auth/login
    GET     http://127.0.0.1:5000/api/v1/usuarios/me
    PATCH   http://127.0.0.1:5000/api/v1/usuarios/me
    DELETE  http://127.0.0.1:5000/api/v1/usuarios/me
    GET     http://127.0.0.1:5000/api/v1/criptomonedas?buscar=bit
    GET     http://127.0.0.1:5000/api/v1/criptomonedas/{simbolo}
    POST    http://127.0.0.1:5000/api/v1/criptomonedas/actualizar-precios
    GET     http://127.0.0.1:5000/api/v1/portafolio
    POST    http://127.0.0.1:5000/api/v1/operaciones
    GET     http://127.0.0.1:5000/api/v1/operaciones?tipo=COMPRA&desde=2026-11-01&hasta=2026-11-30&pagina=1&por_pagina=10
    GET     http://127.0.0.1:5000/api/v1/operaciones/{id_operacion}
    GET     http://127.0.0.1:5000/api/v1/contenidos?categoria=BASICO
    GET     http://127.0.0.1:5000/api/v1/contenidos/{id_contenido}
    POST    http://127.0.0.1:5000/api/v1/contenidos/{id_contenido}/consultas

## Formato de error

```json
{ "error": { "codigo": "VALIDACION", "mensaje": "Los datos enviados no son válidos.", "detalles": { "cantidad": ["Admite máximo 8 decimales."] } } }
```

Códigos: 400 JSON mal formado · 401 sin token o credenciales incorrectas · 403 sin permiso · 404 no existe · 405 método no permitido · 409 ya existe · 415 cuerpo sin JSON · 422 datos inválidos o regla de negocio · 500 error interno · 502 CoinGecko no disponible.

El detalle de cada servicio, con ejemplos reales de petición y respuesta, está en [`docs/SERVICIOS.md`](docs/SERVICIOS.md).
