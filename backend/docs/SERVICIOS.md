# Documentación de los servicios web

API REST de **CryptoWallet Educativa**, versión 1. Todas las rutas empiezan por `/api/v1`.

Esta guía describe cada servicio: qué hace, qué recibe, cómo se valida y qué responde. Los ejemplos de petición y respuesta son **reales**: se obtuvieron ejecutando la API contra la base de datos MySQL del proyecto, con la usuaria de prueba Laura Gómez. La misma información está en formato OpenAPI 3 en [`app/openapi.yaml`](../app/openapi.yaml) y como documentación interactiva en **`/docs`** (Swagger UI) cuando la API está corriendo.

## Convenciones

| Tema | Regla |
|---|---|
| Formato | JSON en UTF-8, tanto en las peticiones (`Content-Type: application/json`) como en las respuestas |
| Autenticación | Encabezado `Authorization: Bearer <token>`. El token se obtiene en `/auth/registro` o `/auth/login` y vence a las 8 horas. La API no guarda sesiones: para cerrar sesión, el cliente descarta el token |
| Dinero | USD con 2 decimales (`total_usd`, `saldo_disponible_usd`) |
| Cantidades | Unidades de criptomoneda con hasta 8 decimales |
| Fechas | ISO 8601: `2026-12-10T09:30:00`; los filtros usan `AAAA-MM-DD` |
| Validación | Cada servicio tiene un esquema (marshmallow) que valida tipos, longitudes, formatos y rangos, y rechaza campos desconocidos |
| CORS | Solo los orígenes de `ORIGENES_PERMITIDOS` (por defecto, el front-end en React `http://localhost:5173`) pueden consumir la API desde el navegador |

## Códigos de estado y formato de error

Todas las respuestas de error tienen la misma forma:

```json
{ "error": { "codigo": "VALIDACION", "mensaje": "Los datos enviados no son válidos.", "detalles": { "campo": ["mensaje"] } } }
```

| HTTP | `codigo` | Significado |
|---|---|---|
| 200 | — | Consulta o actualización correcta |
| 201 | — | Recurso creado (cuenta, operación, lectura) |
| 204 | — | Eliminado, sin contenido |
| 400 | PETICION_INVALIDA | JSON mal formado |
| 401 | NO_AUTENTICADO | Falta el token, es inválido o venció; o credenciales incorrectas |
| 403 | PROHIBIDO | Autenticado pero sin permiso (contraseña de confirmación incorrecta, clave de servicio inválida) |
| 404 | NO_ENCONTRADO | El recurso no existe |
| 405 | METODO_NO_PERMITIDO | Método HTTP no admitido en la ruta |
| 409 | CONFLICTO | El recurso ya existe (correo registrado) |
| 415 | TIPO_NO_SOPORTADO | El cuerpo no se envió como JSON |
| 422 | VALIDACION | Datos inválidos (con `detalles` por campo) o regla de negocio incumplida |
| 500 | ERROR_INTERNO | Error inesperado; no se exponen detalles internos |
| 502 | SERVICIO_EXTERNO | CoinGecko no respondió |

## Resumen de servicios

| # | Método | Ruta | Autenticación | Requisito | Descripción |
|---|---|---|---|---|---|
| 1 | `POST` | `/auth/registro` | No | RF01 | Registrar usuario |
| 2 | `POST` | `/auth/login` | No | RF02 | Iniciar sesión |
| 3 | `GET` | `/usuarios/me` | Token | RF02 | Ver mi perfil |
| 4 | `PATCH` | `/usuarios/me` | Token | RF01 | Actualizar mi nombre |
| 5 | `DELETE` | `/usuarios/me` | Token | RF01 | Eliminar mi cuenta |
| 6 | `GET` | `/criptomonedas` | No | RF03 | Listar criptomonedas |
| 7 | `GET` | `/criptomonedas/{simbolo}` | No | RF04 | Ver una criptomoneda |
| 8 | `POST` | `/criptomonedas/actualizar-precios` | X-Api-Key | RF03 | Actualizar precios |
| 9 | `GET` | `/portafolio` | Token | RF06 | Ver mi portafolio |
| 10 | `POST` | `/operaciones` | Token | RF05 | Comprar o vender |
| 11 | `GET` | `/operaciones` | Token | RF07 | Historial |
| 12 | `GET` | `/operaciones/{id_operacion}` | Token | RF07 | Ver una operación |
| 13 | `GET` | `/contenidos` | Token | RF08 | Listar lecciones |
| 14 | `GET` | `/contenidos/{id_contenido}` | Token | RF08 | Ver una lección |
| 15 | `POST` | `/contenidos/{id_contenido}/consultas` | Token | RF08 | Marcar lección como leída |
| 16 | `GET` | `/salud` | No | — | Estado del servicio |
| 17 | `GET` | `/openapi.yaml` | No | — | Especificación OpenAPI |

## Detalle de cada servicio

### Registrar usuario

| | |
|---|---|
| **Método y ruta** | `POST /api/v1/auth/registro` |
| **Autenticación** | No |
| **Requisito** | RF01 |

Crea la cuenta con USD 10.000 de saldo educativo y un portafolio vacío, en una sola transacción. La contraseña se guarda cifrada. Devuelve un token para usar de inmediato.

**Entrada**

| Campo | Ubicación | Tipo | Obligatorio | Reglas |
|---|---|---|---|---|
| `nombre` | cuerpo | texto | Sí | 3 a 80 caracteres; letras con tildes y ñ, espacios, apóstrofo, punto y guion |
| `correo` | cuerpo | texto | Sí | Formato de correo; máximo 120; único sin importar mayúsculas |
| `contrasena` | cuerpo | texto | Sí | 8 a 64 caracteres, con letras y números |

**Validaciones y reglas de negocio**

- Se quitan los espacios al inicio y al final de los textos.
- Se rechazan campos que el servicio no espera (por ejemplo `rol`).
- El cuerpo debe ser JSON (si no, 415).

**Respuestas**

| Código | Cuándo |
|---|---|
| 201 | Cuenta creada |
| 409 | El correo ya está registrado |
| 415 | El cuerpo no es JSON |
| 422 | Datos inválidos |

**Ejemplo: registro exitoso**

```bash
curl -X POST http://127.0.0.1:5000/api/v1/auth/registro \
  -H "Content-Type: application/json" \
  -d '{"nombre": "Diego Correa", "correo": "diego.correa@correo.com", "contrasena": "Clave2026"}'
```

**Respuesta 201**

```json
{
  "token": "eyJpZCI6NH0.axrN1w.j_iKa...",
  "tipo_token": "Bearer",
  "expira_en_segundos": 28800,
  "usuario": {
    "id": 4,
    "nombre": "Diego Correa",
    "correo": "diego.correa@correo.com",
    "saldo_educativo": 10000.0,
    "fecha_registro": "2026-12-10T11:05:43"
  }
}
```

**Ejemplo: datos inválidos**

```bash
curl -X POST http://127.0.0.1:5000/api/v1/auth/registro \
  -H "Content-Type: application/json" \
  -d '{"nombre": "Diego123", "correo": "diego@correo", "contrasena": "clave"}'
```

**Respuesta 422**

```json
{
  "error": {
    "codigo": "VALIDACION",
    "mensaje": "Los datos enviados no son válidos.",
    "detalles": {
      "nombre": [
        "Solo puede tener letras y espacios."
      ],
      "correo": [
        "El correo no tiene un formato válido."
      ],
      "contrasena": [
        "Debe tener entre 8 y 64 caracteres.",
        "Debe tener letras y números."
      ]
    }
  }
}
```

**Ejemplo: correo duplicado**

```bash
curl -X POST http://127.0.0.1:5000/api/v1/auth/registro \
  -H "Content-Type: application/json" \
  -d '{"nombre": "Diego Correa", "correo": "DIEGO.CORREA@correo.com", "contrasena": "Clave2026"}'
```

**Respuesta 409**

```json
{
  "error": {
    "codigo": "CONFLICTO",
    "mensaje": "Ya existe una cuenta con ese correo."
  }
}
```


### Iniciar sesión

| | |
|---|---|
| **Método y ruta** | `POST /api/v1/auth/login` |
| **Autenticación** | No |
| **Requisito** | RF02 |

Verifica el correo y la contraseña y entrega un token firmado que vence a las 8 horas. El mismo mensaje de error sirve para correo o contraseña incorrectos, para no revelar cuál falló.

**Entrada**

| Campo | Ubicación | Tipo | Obligatorio | Reglas |
|---|---|---|---|---|
| `correo` | cuerpo | texto | Sí |  |
| `contrasena` | cuerpo | texto | Sí |  |

**Respuestas**

| Código | Cuándo |
|---|---|
| 200 | Credenciales correctas |
| 401 | Correo o contraseña incorrectos |
| 415 | El cuerpo no es JSON |
| 422 | Faltan campos |

**Ejemplo: ingreso correcto**

```bash
curl -X POST http://127.0.0.1:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"correo": "laura.gomez@correo.com", "contrasena": "Demo2026"}'
```

**Respuesta 200**

```json
{
  "token": "eyJpZCI6MX0.axrN1w.jyZOF...",
  "tipo_token": "Bearer",
  "expira_en_segundos": 28800,
  "usuario": {
    "id": 1,
    "nombre": "Laura Gómez",
    "correo": "laura.gomez@correo.com",
    "saldo_educativo": 6697.0,
    "fecha_registro": "2026-12-10T11:05:16"
  }
}
```

**Ejemplo: contraseña incorrecta**

```bash
curl -X POST http://127.0.0.1:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"correo": "laura.gomez@correo.com", "contrasena": "Otra2026"}'
```

**Respuesta 401**

```json
{
  "error": {
    "codigo": "NO_AUTENTICADO",
    "mensaje": "Correo o contraseña incorrectos."
  }
}
```

**Ejemplo: cuerpo sin JSON**

```bash
curl -X POST http://127.0.0.1:5000/api/v1/auth/login
```

**Respuesta 415**

```json
{
  "error": {
    "codigo": "TIPO_NO_SOPORTADO",
    "mensaje": "El cuerpo debe enviarse como JSON (Content-Type: application/json)."
  }
}
```


### Ver mi perfil

| | |
|---|---|
| **Método y ruta** | `GET /api/v1/usuarios/me` |
| **Autenticación** | Token |
| **Requisito** | RF02 |

Devuelve los datos del usuario dueño del token. Nunca incluye la contraseña.

**Validaciones y reglas de negocio**

- Sin token, con token alterado o vencido responde 401.

**Respuestas**

| Código | Cuándo |
|---|---|
| 200 | Perfil |
| 401 | Token ausente, inválido o vencido |

**Ejemplo: con token**

```bash
curl -X GET http://127.0.0.1:5000/api/v1/usuarios/me \
  -H "Authorization: Bearer <token>"
```

**Respuesta 200**

```json
{
  "usuario": {
    "id": 1,
    "nombre": "Laura Gómez",
    "correo": "laura.gomez@correo.com",
    "saldo_educativo": 6697.0,
    "fecha_registro": "2026-12-10T11:05:16"
  }
}
```

**Ejemplo: sin token**

```bash
curl -X GET http://127.0.0.1:5000/api/v1/usuarios/me
```

**Respuesta 401**

```json
{
  "error": {
    "codigo": "NO_AUTENTICADO",
    "mensaje": "Falta el token de acceso (Authorization: Bearer <token>)."
  }
}
```


### Actualizar mi nombre

| | |
|---|---|
| **Método y ruta** | `PATCH /api/v1/usuarios/me` |
| **Autenticación** | Token |
| **Requisito** | RF01 |

Cambia el nombre del usuario. El correo y el saldo no se pueden modificar por este servicio.

**Entrada**

| Campo | Ubicación | Tipo | Obligatorio | Reglas |
|---|---|---|---|---|
| `nombre` | cuerpo | texto | Sí | Mismas reglas del registro |

**Validaciones y reglas de negocio**

- Intentar enviar `saldo_educativo` u otro campo se rechaza con 422.

**Respuestas**

| Código | Cuándo |
|---|---|
| 200 | Nombre actualizado |
| 401 | Sin token |
| 422 | Datos inválidos o campos no permitidos |

**Ejemplo: actualización**

```bash
curl -X PATCH http://127.0.0.1:5000/api/v1/usuarios/me \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"nombre": "Diego Alejandro Correa"}'
```

**Respuesta 200**

```json
{
  "usuario": {
    "id": 4,
    "nombre": "Diego Alejandro Correa",
    "correo": "diego.correa@correo.com",
    "saldo_educativo": 10000.0,
    "fecha_registro": "2026-12-10T11:05:43"
  }
}
```

**Ejemplo: intento de cambiar el saldo**

```bash
curl -X PATCH http://127.0.0.1:5000/api/v1/usuarios/me \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"nombre": "D", "saldo_educativo": 999999}'
```

**Respuesta 422**

```json
{
  "error": {
    "codigo": "VALIDACION",
    "mensaje": "Los datos enviados no son válidos.",
    "detalles": {
      "nombre": [
        "Debe tener entre 3 y 80 caracteres."
      ],
      "saldo_educativo": [
        "Unknown field."
      ]
    }
  }
}
```


### Eliminar mi cuenta

| | |
|---|---|
| **Método y ruta** | `DELETE /api/v1/usuarios/me` |
| **Autenticación** | Token |
| **Requisito** | RF01 |

Elimina la cuenta con su portafolio, operaciones y lecturas. Pide la contraseña como confirmación.

**Entrada**

| Campo | Ubicación | Tipo | Obligatorio | Reglas |
|---|---|---|---|---|
| `contrasena` | cuerpo | texto | Sí | Contraseña actual |

**Respuestas**

| Código | Cuándo |
|---|---|
| 204 | Cuenta eliminada |
| 401 | Sin token |
| 403 | Contraseña incorrecta |
| 422 | Falta la contraseña |

**Ejemplo: contraseña incorrecta**

```bash
curl -X DELETE http://127.0.0.1:5000/api/v1/usuarios/me \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"contrasena": "Otra2026"}'
```

**Respuesta 403**

```json
{
  "error": {
    "codigo": "PROHIBIDO",
    "mensaje": "La contraseña no es correcta."
  }
}
```

**Ejemplo: cuenta eliminada**

```bash
curl -X DELETE http://127.0.0.1:5000/api/v1/usuarios/me \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"contrasena": "Clave2026"}'
```

**Respuesta 204**

_Sin contenido._


### Listar criptomonedas

| | |
|---|---|
| **Método y ruta** | `GET /api/v1/criptomonedas` |
| **Autenticación** | No (público) |
| **Requisito** | RF03 |

Catálogo con el precio actual en USD. Es público para que la página de inicio muestre precios sin iniciar sesión.

**Entrada**

| Campo | Ubicación | Tipo | Obligatorio | Reglas |
|---|---|---|---|---|
| `buscar` | consulta | texto | No | Máximo 20 caracteres; solo letras, números y espacios |

**Validaciones y reglas de negocio**

- La búsqueda compara con el nombre y el símbolo sin distinguir mayúsculas.

**Respuestas**

| Código | Cuándo |
|---|---|
| 200 | Lista (puede estar vacía) |
| 422 | Búsqueda con caracteres no permitidos o demasiado larga |

**Ejemplo: catálogo completo**

```bash
curl -X GET http://127.0.0.1:5000/api/v1/criptomonedas
```

**Respuesta 200**

```json
{
  "total": 5,
  "criptomonedas": [
    {
      "id": 1,
      "nombre": "Bitcoin",
      "simbolo": "BTC",
      "precio_usd": 97250.0
    },
    {
      "id": 2,
      "nombre": "Ethereum",
      "simbolo": "ETH",
      "precio_usd": 3610.5
    },
    {
      "id": 3,
      "nombre": "Solana",
      "simbolo": "SOL",
      "precio_usd": 212.4
    },
    {
      "id": 4,
      "nombre": "Cardano",
      "simbolo": "ADA",
      "precio_usd": 0.98
    },
    {
      "id": 5,
      "nombre": "Tether",
      "simbolo": "USDT",
      "precio_usd": 1.0
    }
  ]
}
```

**Ejemplo: búsqueda**

```bash
curl -X GET http://127.0.0.1:5000/api/v1/criptomonedas?buscar=bit
```

**Respuesta 200**

```json
{
  "total": 1,
  "criptomonedas": [
    {
      "id": 1,
      "nombre": "Bitcoin",
      "simbolo": "BTC",
      "precio_usd": 97250.0
    }
  ]
}
```

**Ejemplo: intento de inyección SQL**

```bash
curl -X GET http://127.0.0.1:5000/api/v1/criptomonedas?buscar=%27%20OR%201%3D1
```

**Respuesta 422**

```json
{
  "error": {
    "codigo": "VALIDACION",
    "mensaje": "Los datos enviados no son válidos.",
    "detalles": {
      "buscar": [
        "Use solo letras, números y espacios."
      ]
    }
  }
}
```


### Ver una criptomoneda

| | |
|---|---|
| **Método y ruta** | `GET /api/v1/criptomonedas/{simbolo}` |
| **Autenticación** | No (público) |
| **Requisito** | RF04 |

Detalle por símbolo, sin distinguir mayúsculas (`eth` = `ETH`).

**Entrada**

| Campo | Ubicación | Tipo | Obligatorio | Reglas |
|---|---|---|---|---|
| `simbolo` | ruta | texto | Sí |  |

**Respuestas**

| Código | Cuándo |
|---|---|
| 200 | Detalle |
| 404 | El símbolo no existe |

**Ejemplo: detalle**

```bash
curl -X GET http://127.0.0.1:5000/api/v1/criptomonedas/eth
```

**Respuesta 200**

```json
{
  "criptomoneda": {
    "id": 2,
    "nombre": "Ethereum",
    "simbolo": "ETH",
    "precio_usd": 3610.5
  }
}
```

**Ejemplo: símbolo inexistente**

```bash
curl -X GET http://127.0.0.1:5000/api/v1/criptomonedas/XYZ
```

**Respuesta 404**

```json
{
  "error": {
    "codigo": "NO_ENCONTRADO",
    "mensaje": "No existe la criptomoneda XYZ."
  }
}
```


### Actualizar precios (servicio interno)

| | |
|---|---|
| **Método y ruta** | `POST /api/v1/criptomonedas/actualizar-precios` |
| **Autenticación** | Clave de servicio (`X-Api-Key`) |
| **Requisito** | RF03 |

Actualiza los precios desde la API pública de CoinGecko. Si se envían precios en el cuerpo, usa esos valores, lo que sirve sin conexión o para pruebas. Está pensado para una tarea programada (por ejemplo, cron cada minuto), no para el navegador.

**Entrada**

| Campo | Ubicación | Tipo | Obligatorio | Reglas |
|---|---|---|---|---|
| `X-Api-Key` | encabezado | texto | Sí | Debe coincidir con CLAVE_SERVICIO |
| `precios` | cuerpo | objeto | No | { símbolo: precio }, precios mayores que 0 |

**Validaciones y reglas de negocio**

- La clave se compara en tiempo constante (`hmac.compare_digest`).
- Los símbolos que no existen se informan en `desconocidos` y no se guardan.

**Respuestas**

| Código | Cuándo |
|---|---|
| 200 | Precios actualizados |
| 403 | Clave de servicio inválida |
| 422 | Precio no numérico o menor o igual a 0 |
| 502 | CoinGecko no responde |

**Ejemplo: sin clave**

```bash
curl -X POST http://127.0.0.1:5000/api/v1/criptomonedas/actualizar-precios \
  -H "Content-Type: application/json" \
  -d '{}'
```

**Respuesta 403**

```json
{
  "error": {
    "codigo": "PROHIBIDO",
    "mensaje": "Clave de servicio inválida."
  }
}
```

**Ejemplo: precios manuales**

```bash
curl -X POST http://127.0.0.1:5000/api/v1/criptomonedas/actualizar-precios \
  -H "X-Api-Key: <clave>" \
  -H "Content-Type: application/json" \
  -d '{"precios": {"SOL": 215.8, "DOGE": 0.41}}'
```

**Respuesta 200**

```json
{
  "fuente": "manual",
  "actualizados": [
    "SOL"
  ],
  "desconocidos": [
    "DOGE"
  ]
}
```


### Ver mi portafolio

| | |
|---|---|
| **Método y ruta** | `GET /api/v1/portafolio` |
| **Autenticación** | Token |
| **Requisito** | RF06 |

Resume la situación del usuario con los precios actuales: saldo disponible, valor en criptomonedas, patrimonio total, ganancia o pérdida frente a los USD 10.000 iniciales y cada posición con su participación.

**Respuestas**

| Código | Cuándo |
|---|---|
| 200 | Resumen |
| 401 | Sin token |

**Ejemplo: portafolio de la usuaria de prueba**

```bash
curl -X GET http://127.0.0.1:5000/api/v1/portafolio \
  -H "Authorization: Bearer <token>"
```

**Respuesta 200**

```json
{
  "saldo_disponible_usd": 6697.0,
  "valor_criptomonedas_usd": 3389.2,
  "patrimonio_total_usd": 10086.2,
  "ganancia_usd": 86.2,
  "rentabilidad_porcentaje": 0.86,
  "posiciones": [
    {
      "simbolo": "BTC",
      "nombre": "Bitcoin",
      "cantidad": 0.02,
      "precio_usd": 97250.0,
      "valor_usd": 1945.0,
      "porcentaje": 57.4
    },
    {
      "simbolo": "ETH",
      "nombre": "Ethereum",
      "cantidad": 0.4,
      "precio_usd": 3610.5,
      "valor_usd": 1444.2,
      "porcentaje": 42.6
    }
  ]
}
```


### Comprar o vender

| | |
|---|---|
| **Método y ruta** | `POST /api/v1/operaciones` |
| **Autenticación** | Token |
| **Requisito** | RF05 |

Simula una compra o venta al precio actual. Actualiza saldo, posición, historial y valor del portafolio en una sola transacción; si algo falla, no se guarda nada. En MySQL la fila del usuario se bloquea (`SELECT ... FOR UPDATE`) para que dos operaciones simultáneas no gasten el mismo saldo.

**Entrada**

| Campo | Ubicación | Tipo | Obligatorio | Reglas |
|---|---|---|---|---|
| `simbolo` | cuerpo | texto | Sí | 2 a 10 letras o números; debe existir |
| `tipo` | cuerpo | texto | Sí | COMPRA o VENTA |
| `cantidad` | cuerpo | número | Sí | Mayor que 0, máximo 8 decimales, máximo 1.000.000.000; se rechazan NaN e Infinity |

**Validaciones y reglas de negocio**

- La compra no puede superar el saldo disponible.
- La venta no puede superar la cantidad que se tiene; si se vende todo, la posición desaparece.
- El total se redondea a centavos.

**Respuestas**

| Código | Cuándo |
|---|---|
| 201 | Operación registrada; encabezado `Location` con la dirección de la operación |
| 401 | Sin token |
| 404 | El símbolo no existe |
| 422 | Datos inválidos o regla de negocio incumplida |

**Ejemplo: compra**

```bash
curl -X POST http://127.0.0.1:5000/api/v1/operaciones \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"simbolo": "BTC", "tipo": "COMPRA", "cantidad": 0.005}'
```

**Respuesta 201** · `Location: /api/v1/operaciones/8`

```json
{
  "operacion": {
    "id": 8,
    "tipo": "COMPRA",
    "simbolo": "BTC",
    "cantidad": 0.005,
    "precio_unitario_usd": 97250.0,
    "total_usd": 486.25,
    "fecha": "2026-12-10T11:05:43"
  },
  "saldo_disponible_usd": 6210.75
}
```

**Ejemplo: venta**

```bash
curl -X POST http://127.0.0.1:5000/api/v1/operaciones \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"simbolo": "ETH", "tipo": "VENTA", "cantidad": 0.1}'
```

**Respuesta 201** · `Location: /api/v1/operaciones/9`

```json
{
  "operacion": {
    "id": 9,
    "tipo": "VENTA",
    "simbolo": "ETH",
    "cantidad": 0.1,
    "precio_unitario_usd": 3610.5,
    "total_usd": 361.05,
    "fecha": "2026-12-10T11:05:43"
  },
  "saldo_disponible_usd": 6571.8
}
```

**Ejemplo: datos inválidos**

```bash
curl -X POST http://127.0.0.1:5000/api/v1/operaciones \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"simbolo": "BTC", "tipo": "REGALO", "cantidad": 0.123456789}'
```

**Respuesta 422**

```json
{
  "error": {
    "codigo": "VALIDACION",
    "mensaje": "Los datos enviados no son válidos.",
    "detalles": {
      "tipo": [
        "Debe ser COMPRA o VENTA."
      ],
      "cantidad": [
        "Admite máximo 8 decimales."
      ]
    }
  }
}
```

**Ejemplo: saldo insuficiente**

```bash
curl -X POST http://127.0.0.1:5000/api/v1/operaciones \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"simbolo": "BTC", "tipo": "COMPRA", "cantidad": 1}'
```

**Respuesta 422**

```json
{
  "error": {
    "codigo": "VALIDACION",
    "mensaje": "Saldo insuficiente: la compra cuesta USD 97.250,00 y tiene USD 6.571,80 disponibles."
  }
}
```

**Ejemplo: vender más de lo que se tiene**

```bash
curl -X POST http://127.0.0.1:5000/api/v1/operaciones \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"simbolo": "SOL", "tipo": "VENTA", "cantidad": 5}'
```

**Respuesta 422**

```json
{
  "error": {
    "codigo": "VALIDACION",
    "mensaje": "No puede vender 5 SOL: tiene 0 en su portafolio."
  }
}
```


### Historial de operaciones

| | |
|---|---|
| **Método y ruta** | `GET /api/v1/operaciones` |
| **Autenticación** | Token |
| **Requisito** | RF07 |

Operaciones del usuario, de la más reciente a la más antigua, con filtros y paginación.

**Entrada**

| Campo | Ubicación | Tipo | Obligatorio | Reglas |
|---|---|---|---|---|
| `tipo` | consulta | texto | No | COMPRA o VENTA |
| `desde` | consulta | fecha | No | AAAA-MM-DD; fecha existente; no futura |
| `hasta` | consulta | fecha | No | Igual o posterior a desde; no futura |
| `pagina` | consulta | entero | No | 1 o mayor (por defecto 1) |
| `por_pagina` | consulta | entero | No | Entre 1 y 50 (por defecto 10) |

**Validaciones y reglas de negocio**

- `hasta` incluye todo el día final.
- Se rechazan parámetros desconocidos.

**Respuestas**

| Código | Cuándo |
|---|---|
| 200 | Página del historial |
| 401 | Sin token |
| 422 | Parámetros inválidos |

**Ejemplo: primera página de 3**

```bash
curl -X GET http://127.0.0.1:5000/api/v1/operaciones?por_pagina=3 \
  -H "Authorization: Bearer <token>"
```

**Respuesta 200**

```json
{
  "total": 5,
  "pagina": 1,
  "por_pagina": 3,
  "total_paginas": 2,
  "operaciones": [
    {
      "id": 9,
      "tipo": "VENTA",
      "simbolo": "ETH",
      "cantidad": 0.1,
      "precio_unitario_usd": 3610.5,
      "total_usd": 361.05,
      "fecha": "2026-12-10T11:05:43"
    },
    {
      "id": 8,
      "tipo": "COMPRA",
      "simbolo": "BTC",
      "cantidad": 0.005,
      "precio_unitario_usd": 97250.0,
      "total_usd": 486.25,
      "fecha": "2026-12-10T11:05:43"
    },
    "..."
  ]
}
```

**Ejemplo: filtro por tipo y fechas**

```bash
curl -X GET http://127.0.0.1:5000/api/v1/operaciones?tipo=COMPRA&desde=2026-11-01&hasta=2026-11-30 \
  -H "Authorization: Bearer <token>"
```

**Respuesta 200**

```json
{
  "total": 2,
  "pagina": 1,
  "por_pagina": 10,
  "total_paginas": 1,
  "operaciones": [
    {
      "id": 2,
      "tipo": "COMPRA",
      "simbolo": "ETH",
      "cantidad": 0.5,
      "precio_unitario_usd": 3520.0,
      "total_usd": 1760.0,
      "fecha": "2026-11-05T14:40:00"
    },
    {
      "id": 1,
      "tipo": "COMPRA",
      "simbolo": "BTC",
      "cantidad": 0.02,
      "precio_unitario_usd": 95400.0,
      "total_usd": 1908.0,
      "fecha": "2026-11-03T09:15:00"
    }
  ]
}
```

**Ejemplo: fecha que no existe**

```bash
curl -X GET http://127.0.0.1:5000/api/v1/operaciones?desde=2026-11-20&hasta=2026-02-30 \
  -H "Authorization: Bearer <token>"
```

**Respuesta 422**

```json
{
  "error": {
    "codigo": "VALIDACION",
    "mensaje": "Los datos enviados no son válidos.",
    "detalles": {
      "hasta": [
        "Fecha no válida (use AAAA-MM-DD)."
      ]
    }
  }
}
```


### Ver una operación

| | |
|---|---|
| **Método y ruta** | `GET /api/v1/operaciones/{id_operacion}` |
| **Autenticación** | Token |
| **Requisito** | RF07 |

Detalle de una operación. Solo el dueño puede verla: la de otro usuario responde 404, para no revelar que existe.

**Entrada**

| Campo | Ubicación | Tipo | Obligatorio | Reglas |
|---|---|---|---|---|
| `id_operacion` | ruta | entero | Sí |  |

**Respuestas**

| Código | Cuándo |
|---|---|
| 200 | Detalle |
| 401 | Sin token |
| 404 | No existe o es de otro usuario |

**Ejemplo: operación propia**

```bash
curl -X GET http://127.0.0.1:5000/api/v1/operaciones/9 \
  -H "Authorization: Bearer <token>"
```

**Respuesta 200**

```json
{
  "operacion": {
    "id": 9,
    "tipo": "VENTA",
    "simbolo": "ETH",
    "cantidad": 0.1,
    "precio_unitario_usd": 3610.5,
    "total_usd": 361.05,
    "fecha": "2026-12-10T11:05:43"
  }
}
```

**Ejemplo: operación de otro usuario**

```bash
curl -X GET http://127.0.0.1:5000/api/v1/operaciones/9 \
  -H "Authorization: Bearer <token>"
```

**Respuesta 404**

```json
{
  "error": {
    "codigo": "NO_ENCONTRADO",
    "mensaje": "La operación no existe."
  }
}
```


### Listar lecciones

| | |
|---|---|
| **Método y ruta** | `GET /api/v1/contenidos` |
| **Autenticación** | Token |
| **Requisito** | RF08 |

Lecciones del módulo educativo con el indicador `consultado` (si el usuario ya la leyó) y el total leído.

**Entrada**

| Campo | Ubicación | Tipo | Obligatorio | Reglas |
|---|---|---|---|---|
| `categoria` | consulta | texto | No | BASICO, INTERMEDIO o AVANZADO |

**Respuestas**

| Código | Cuándo |
|---|---|
| 200 | Lista |
| 401 | Sin token |
| 422 | Categoría no válida |

**Ejemplo: filtro por categoría**

```bash
curl -X GET http://127.0.0.1:5000/api/v1/contenidos?categoria=INTERMEDIO \
  -H "Authorization: Bearer <token>"
```

**Respuesta 200**

```json
{
  "total": 2,
  "leidos": 2,
  "contenidos": [
    {
      "id": 3,
      "titulo": "Wallets y seguridad",
      "descripcion": "Tipos de billeteras, llaves privadas y buenas prácticas para proteger los fondos.",
      "categoria": "INTERMEDIO",
      "consultado": true
    },
    {
      "id": 4,
      "titulo": "Volatilidad y gestión del riesgo",
      "descripcion": "Por qué cambian los precios, diversificación y cómo no invertir más de lo que se puede perder.",
      "categoria": "INTERMEDIO",
      "consultado": false
    }
  ]
}
```


### Ver una lección

| | |
|---|---|
| **Método y ruta** | `GET /api/v1/contenidos/{id_contenido}` |
| **Autenticación** | Token |
| **Requisito** | RF08 |

Detalle de una lección con su indicador de lectura.

**Entrada**

| Campo | Ubicación | Tipo | Obligatorio | Reglas |
|---|---|---|---|---|
| `id_contenido` | ruta | entero | Sí |  |

**Respuestas**

| Código | Cuándo |
|---|---|
| 200 | Lección |
| 401 | Sin token |
| 404 | No existe |

**Ejemplo: detalle**

```bash
curl -X GET http://127.0.0.1:5000/api/v1/contenidos/2 \
  -H "Authorization: Bearer <token>"
```

**Respuesta 200**

```json
{
  "contenido": {
    "id": 2,
    "titulo": "Cómo funciona la blockchain",
    "descripcion": "Bloques, cadenas, nodos y consenso explicados con ejemplos sencillos.",
    "categoria": "BASICO",
    "consultado": false
  }
}
```


### Marcar lección como leída

| | |
|---|---|
| **Método y ruta** | `POST /api/v1/contenidos/{id_contenido}/consultas` |
| **Autenticación** | Token |
| **Requisito** | RF08 |

Registra la lectura en la tabla `consulta`. Es idempotente: si ya estaba leída responde 200 y no la duplica.

**Entrada**

| Campo | Ubicación | Tipo | Obligatorio | Reglas |
|---|---|---|---|---|
| `id_contenido` | ruta | entero | Sí |  |

**Respuestas**

| Código | Cuándo |
|---|---|
| 201 | Lectura registrada |
| 200 | Ya estaba leída |
| 401 | Sin token |
| 404 | No existe |

**Ejemplo: primera lectura**

```bash
curl -X POST http://127.0.0.1:5000/api/v1/contenidos/2/consultas \
  -H "Authorization: Bearer <token>"
```

**Respuesta 201**

```json
{
  "contenido": {
    "id": 2,
    "titulo": "Cómo funciona la blockchain",
    "descripcion": "Bloques, cadenas, nodos y consenso explicados con ejemplos sencillos.",
    "categoria": "BASICO",
    "consultado": true
  },
  "nueva": true
}
```

**Ejemplo: lectura repetida**

```bash
curl -X POST http://127.0.0.1:5000/api/v1/contenidos/2/consultas \
  -H "Authorization: Bearer <token>"
```

**Respuesta 200**

```json
{
  "contenido": {
    "id": 2,
    "titulo": "Cómo funciona la blockchain",
    "descripcion": "Bloques, cadenas, nodos y consenso explicados con ejemplos sencillos.",
    "categoria": "BASICO",
    "consultado": true
  },
  "nueva": false
}
```


### Estado del servicio

| | |
|---|---|
| **Método y ruta** | `GET /api/v1/salud` |
| **Autenticación** | No |
| **Requisito** | — |

Indica si la API y la base de datos responden. Sirve para el monitoreo del despliegue.

**Respuestas**

| Código | Cuándo |
|---|---|
| 200 | Todo disponible |
| 503 | La base de datos no responde |

**Ejemplo: consulta**

```bash
curl -X GET http://127.0.0.1:5000/api/v1/salud
```

**Respuesta 200**

```json
{
  "estado": "ok",
  "base_datos": "disponible"
}
```

