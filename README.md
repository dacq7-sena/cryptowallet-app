# CryptoWallet Educativa

[![CI](https://github.com/dacq7-sena/cryptowallet-app/actions/workflows/ci.yml/badge.svg)](https://github.com/dacq7-sena/cryptowallet-app/actions/workflows/ci.yml)

Evidencia **GA8-220501096-AA1-EV01. Desarrollar software a partir de la integración de sus módulos componentes**
Diego Alejandro Correa Quiroz · Aprendiz del Tecnólogo en Análisis y Desarrollo de Software (SENA) · Ficha 3336218

CryptoWallet Educativa es una aplicación web para aprender a invertir en criptomonedas sin arriesgar dinero real. Cada usuario recibe un saldo simulado de USD 10.000. Con ese saldo consulta el mercado, compra y vende al precio actual, sigue su portafolio y su historial, y estudia lecciones cortas.

Este repositorio integra en una sola aplicación los módulos que se construyeron por separado:

| Módulo | Carpeta | Tecnología | Evidencia de origen |
|---|---|---|---|
| Front-end (presentación) | [`frontend/`](frontend) | React 19, Vite 7, React Router 7 | GA7-AA4-EV03 |
| Back-end (servicios web y negocio) | [`backend/`](backend) | Flask 3, SQLAlchemy 2, marshmallow | GA7-AA5-EV03 |
| Base de datos | [`backend/sql/`](backend/sql) | MySQL 8.4 | GA6 |
| Pruebas de la API | [`backend/postman/`](backend/postman) | Postman / Newman | GA7-AA5-EV04 |

![Arquitectura](docs/diagramas/componentes.png)

## Cómo se integran

- El front-end ya no guarda datos en el navegador. Todo pasa por la API REST `/api/v1`: registro, inicio de sesión, precios, compras y ventas, portafolio, historial y lecturas.
- La capa de integración del front-end está en `frontend/src/servicios/`:
  - `http.js` es el cliente HTTP. Envía el token y convierte los errores de la API.
  - `api.js` tiene una función por cada endpoint.
  - `adaptadores.js` traduce el JSON de la API al formato de los componentes.
- En producción, Flask entrega el front-end compilado (`frontend/dist/index.html`) en `/` y la API en `/api/v1`. Las dos quedan en el mismo origen, así que no hace falta CORS.
- En desarrollo, Vite (puerto 5173) reenvía `/api` a Flask (puerto 5000) con su proxy.

## Aplicación publicada

| Recurso | URL |
|---|---|
| Aplicación web | https://cryptowallet-app-production.up.railway.app/ |
| Documentación de la API | https://cryptowallet-app-production.up.railway.app/docs |
| Salud del servicio | https://cryptowallet-app-production.up.railway.app/api/v1/salud |

Se despliega en Railway (Docker + MySQL) con cada push a `main`. Ver [`docs/DESPLIEGUE.md`](docs/DESPLIEGUE.md).

## Requisitos

Ubuntu (o cualquier Linux, macOS o Windows), Python 3.11 o superior, Node.js 20 o superior, MySQL 8 y Git.

## Instalación

```bash
git clone https://github.com/dacq7-sena/cryptowallet-app.git
cd cryptowallet-app

# 1. Base de datos (una sola vez)
sudo mysql < backend/sql/01_cryptowallet_educativa_modelo_fisico.sql
sudo mysql < backend/sql/02_restricciones_check.sql
sudo mysql < backend/sql/03_datos_prueba.sql
sudo mysql -e "CREATE USER IF NOT EXISTS 'cryptowallet'@'localhost' IDENTIFIED BY 'CryptoWallet2026';
               GRANT ALL ON cryptowallet_educativa.* TO 'cryptowallet'@'localhost';"

# 2. Back-end
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env          # cambie SECRET_KEY y CLAVE_SERVICIO
flask --app app demo          # contraseña Demo2026 para la usuaria de prueba
cd ..

# 3. Front-end
cd frontend && npm install && cd ..
```

## Ejecución

| Modo | Comandos | Dirección |
|---|---|---|
| Producción local (un solo servidor) | `cd frontend && npm run build` y luego `cd backend && flask --app app run` | http://127.0.0.1:5000/ |
| Desarrollo (recarga en caliente) | Terminal 1: `cd backend && flask --app app run --debug`<br>Terminal 2: `cd frontend && npm run dev` | http://localhost:5173/ |

Cuenta de demostración: **laura.gomez@correo.com / Demo2026**. La documentación de la API está en http://127.0.0.1:5000/docs.

Para actualizar los precios con CoinGecko: `flask --app app actualizar-precios`.

## Pruebas y estándar de codificación

| Módulo | Pruebas unitarias | Estándar |
|---|---|---|
| Back-end | `cd backend && pytest` (62 pruebas) | `black --check . && flake8` (PEP 8) |
| Front-end | `cd frontend && npm test` (31 pruebas) | `npm run lint && npm run formato:revisar` (ESLint y Prettier) |
| API completa | Colección de Postman en `backend/postman/` (44 peticiones, 104 verificaciones) | — |

GitHub Actions ejecuta todo esto en cada push (`.github/workflows/ci.yml`).

## Versión compilada

`bash scripts/compilar.sh` genera `release/cryptowallet-app-<versión>.zip` con:

- el front-end compilado;
- el paquete instalable del back-end (`.whl`);
- los scripts SQL;
- la guía de instalación.

Las versiones se publican en [GitHub Releases](https://github.com/dacq7-sena/cryptowallet-app/releases).

## Documentación

| Documento | Contenido |
|---|---|
| [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md) | Capas, componentes, paquetes, clases, patrones de diseño, seguridad, librerías y mapa de navegación |
| [`docs/ENTORNOS.md`](docs/ENTORNOS.md) | Ambientes de desarrollo y de pruebas, configuración del servidor y de la base de datos, IDE |
| [`docs/DESPLIEGUE.md`](docs/DESPLIEGUE.md) | Despliegue en producción (Railway): servicios, variables, pasos y operación |
| [`backend/ENDPOINTS.md`](backend/ENDPOINTS.md) | Los 17 endpoints de la API |
| [`backend/docs/SERVICIOS.md`](backend/docs/SERVICIOS.md) | Cada servicio con ejemplos reales |

## Estructura

```
cryptowallet-app/
├── backend/            API REST (Flask) y entrega del front-end
│   ├── app/            api/ (controladores), servicios/ (negocio), modelos.py (ORM),
│   │                   esquemas.py (validación), seguridad.py, web.py, config.py
│   ├── tests/          pruebas unitarias (pytest)
│   ├── sql/            scripts de MySQL
│   └── postman/        colección y entorno de Postman
├── frontend/           interfaz web (React)
│   └── src/            pages/, components/, context/, hooks/, servicios/, utils/, data/
├── docs/               arquitectura, ambientes y diagramas
├── scripts/            compilar.sh (versión para Releases)
└── .github/workflows/  integración continua
```
