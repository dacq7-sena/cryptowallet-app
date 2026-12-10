# CryptoWallet Educativa – Back-end (API REST en Flask)

Módulo back-end de [CryptoWallet Educativa](../README.md). Se construyó en la evidencia GA7-220501096-AA5-EV03 y se integró con el front-end en la GA8-220501096-AA1-EV01.
Diego Alejandro Correa Quiroz · Aprendiz del Tecnólogo en Análisis y Desarrollo de Software (SENA) · Ficha 3336218

Además de la API, el back-end entrega en `/` el front-end compilado (`../frontend/dist/index.html`). Ver `app/web.py`.

Servicios web REST de CryptoWallet Educativa, la plataforma para aprender a invertir en criptomonedas con un saldo simulado de USD 10.000. La API expone como métodos reutilizables las funciones del software: registro e inicio de sesión, mercado, compra y venta simulada, portafolio, historial y contenido educativo. La consumen el front-end en React y cualquier otro cliente (aplicación móvil, Postman, curl).

![Documentación interactiva](docs/capturas/01_swagger_general.jpg)

## Documentación

| Documento | Contenido |
|---|---|
| [`docs/SERVICIOS.md`](docs/SERVICIOS.md) | Cada servicio con su descripción, entrada, validaciones, códigos de respuesta y ejemplos reales de petición y respuesta |
| [`app/openapi.yaml`](app/openapi.yaml) | Especificación **OpenAPI 3.0** completa (estándar de la industria) |
| `http://127.0.0.1:5000/docs` | Documentación interactiva con **Swagger UI**: permite probar cada servicio desde el navegador, con el botón **Authorize** para el token |

## Servicios

| Método | Ruta (`/api/v1`) | Autenticación | Requisito | Descripción |
|---|---|---|---|---|
| POST | `/auth/registro` | No | RF01 | Registrar usuario con saldo inicial y portafolio |
| POST | `/auth/login` | No | RF02 | Iniciar sesión y obtener token |
| GET | `/usuarios/me` | Token | RF02 | Ver mi perfil |
| PATCH | `/usuarios/me` | Token | RF01 | Actualizar mi nombre |
| DELETE | `/usuarios/me` | Token | RF01 | Eliminar mi cuenta (con contraseña) |
| GET | `/criptomonedas` | No | RF03 | Listar criptomonedas, con búsqueda |
| GET | `/criptomonedas/{simbolo}` | No | RF04 | Ver una criptomoneda |
| POST | `/criptomonedas/actualizar-precios` | X-Api-Key | RF03 | Actualizar precios desde CoinGecko (servicio interno) |
| GET | `/portafolio` | Token | RF06 | Resumen del portafolio a precio actual |
| POST | `/operaciones` | Token | RF05 | Comprar o vender |
| GET | `/operaciones` | Token | RF07 | Historial con filtros por tipo y fechas, y paginación |
| GET | `/operaciones/{id}` | Token | RF07 | Ver una operación propia |
| GET | `/contenidos` | Token | RF08 | Listar lecciones, con filtro por categoría |
| GET | `/contenidos/{id}` | Token | RF08 | Ver una lección |
| POST | `/contenidos/{id}/consultas` | Token | RF08 | Marcar lección como leída |
| GET | `/salud` | No | — | Estado de la API y la base de datos |
| GET | `/openapi.yaml` | No | — | Especificación OpenAPI |

## Diseño

- **REST:**
  - Los recursos son sustantivos en plural (`/operaciones`, `/contenidos`).
  - Los métodos HTTP indican la acción: GET consulta, POST crea, PATCH modifica y DELETE elimina.
  - Las respuestas usan códigos de estado estándar: 201 con el encabezado `Location` al crear, 204 al eliminar, 404 y 422.
  - La API está versionada en la ruta (`/api/v1`).
- **Sin estado (stateless):** cada petición lleva su token firmado (`Authorization: Bearer`), que vence a las 8 horas. El servidor no guarda sesiones.
- **Capas:**

  | Capa | Archivos | Responsabilidad |
  |---|---|---|
  | Servicios web | `app/api/*.py` | Rutas HTTP: reciben la petición, validan y responden |
  | Validación | `app/esquemas.py` | Esquemas marshmallow de cada entrada |
  | Seguridad | `app/seguridad.py` | Token de acceso y clave de servicio |
  | Lógica de negocio | `app/servicios/*.py` | Simulador, usuarios y precios. Es la misma lógica del módulo web (GA7-AA3), reutilizada |
  | Datos | `app/modelos.py` | Modelos SQLAlchemy de las 7 tablas del modelo físico |
  | Respuestas | `app/serializadores.py`, `app/errores.py` | Conversión a JSON y formato único de errores |

- **Errores uniformes:** `{"error": {"codigo", "mensaje", "detalles"}}` en todos los casos. Los errores internos nunca exponen detalles del servidor.
- **Base de datos:** la misma de MySQL del proyecto (`cryptowallet_educativa`), creada con los scripts de `sql/`.

## Validaciones

| Dato | Reglas |
|---|---|
| Nombre | 3 a 80 caracteres; letras con tildes y ñ, espacios, apóstrofo, punto y guion |
| Correo | Formato válido, máximo 120, único sin importar mayúsculas |
| Contraseña | 8 a 64 caracteres con letras y números; se guarda cifrada |
| Cantidad | Número mayor que 0, máximo 8 decimales, máximo 1.000.000.000; se rechazan `NaN` e `Infinity` |
| Operación | No comprar por más del saldo ni vender más de lo que se tiene, en una transacción con bloqueo de la fila del usuario |
| Fechas | Formato AAAA-MM-DD, fecha existente, no futura, `hasta` ≥ `desde` |
| Paginación | `pagina` ≥ 1; `por_pagina` entre 1 y 50 |
| Búsqueda | Máximo 20 caracteres; solo letras, números y espacios |
| General | Cuerpo obligatoriamente JSON (415); JSON mal formado (400); campos desconocidos rechazados (422); textos sin espacios sobrantes |
| Acceso | Token ausente, alterado o vencido (401); operaciones de otro usuario ocultas (404); clave de servicio comparada en tiempo constante |

## Instalación y ejecución

Requisitos: Python 3.11 o superior y MySQL 8 con la base `cryptowallet_educativa`, creada con los scripts de `sql/`.

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env          # ajustar la conexión a MySQL y las claves
flask --app app demo          # contraseña Demo2026 para laura.gomez@correo.com
flask --app app run --debug
```

Después de arrancar:
- Documentación interactiva: http://127.0.0.1:5000/docs
- Ejemplo con curl:

```bash
curl -X POST http://127.0.0.1:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"correo": "laura.gomez@correo.com", "contrasena": "Demo2026"}'
```

## Pruebas y estándar de codificación

```bash
pytest          # 62 pruebas: servicios, validaciones, seguridad, documentación y entrega del front-end
black --check .
flake8
```

- **Qué cubren las pruebas:**
  - cada servicio, con sus casos correctos y de error;
  - las validaciones de cada campo y las reglas de negocio;
  - el token (ausente, alterado, vencido), el aislamiento entre usuarios y CORS;
  - que `openapi.yaml` sea una especificación válida y que **todas las rutas de la API estén documentadas** en ella.

  La consulta a CoinGecko se reemplaza por un doble de prueba para no depender de internet.
- **Prueba con MySQL:** además, se ejecutaron los 17 servicios contra la base de datos MySQL del proyecto (36 llamadas). Esos ejemplos reales son los de `docs/SERVICIOS.md`.
- **Estándar de codificación:** PEP 8 verificado con Black y Flake8. Cada módulo y cada servicio tiene un docstring con su propósito y el requisito que atiende.

## Pruebas con Postman

La carpeta `postman/` tiene la colección y el entorno para probar la API con Postman:

- `CryptoWallet_API.postman_collection.json`: 44 peticiones en 8 carpetas (Sistema, Autenticación, Usuarios, Criptomonedas, Portafolio, Operaciones, Contenidos y Eliminar cuenta), con 104 verificaciones automáticas. Revisan el código de estado, el formato de error, las reglas de negocio, el encabezado `Location`, el orden del historial y que cada respuesta tarde menos de 1 s.
- `CryptoWallet_Local.postman_environment.json`: el entorno **CryptoWallet - Local** con `baseUrl`, el usuario de demostración y `claveServicio`.

**Cómo usarla:**

1. Inicie la API con `flask --app app run`.
2. En Postman, use **Import** para cargar los dos archivos.
3. Seleccione el entorno **CryptoWallet - Local** y escriba en `claveServicio` el valor de `CLAVE_SERVICIO` de su `.env`.
4. Ejecute la colección con **Run collection**. La colección guarda sola el token y los ids que necesita, y crea un correo nuevo en cada ejecución, así que se puede repetir las veces que quiera.

También se puede ejecutar desde la terminal con Newman:

```bash
npx newman run postman/CryptoWallet_API.postman_collection.json \
  -e postman/CryptoWallet_Local.postman_environment.json \
  --env-var claveServicio=<CLAVE_SERVICIO>
```

La lista completa de endpoints está en [`ENDPOINTS.md`](ENDPOINTS.md).

## Control de versiones

Proyecto versionado con Git y publicado en GitHub, con mensajes de commit en formato Conventional Commits.
