# Despliegue en producción (Railway)

| Recurso | URL |
|---|---|
| Aplicación web | https://cryptowallet-app-production.up.railway.app/ |
| Documentación de la API (Swagger UI) | https://cryptowallet-app-production.up.railway.app/docs |
| Especificación OpenAPI | https://cryptowallet-app-production.up.railway.app/api/v1/openapi.yaml |
| Salud del servicio | https://cryptowallet-app-production.up.railway.app/api/v1/salud |

## Arquitectura del despliegue

Un proyecto de Railway con dos servicios en la región US West:

| Servicio | Origen | Detalle |
|---|---|---|
| `cryptowallet-app` | Repositorio `dacq7-sena/cryptowallet-app`, rama `main` | Imagen construida con el `Dockerfile` (Node 24 compila el front-end; Python 3.12 + Gunicorn sirve la API y el front-end). Puerto 8080, dominio público con HTTPS |
| `MySQL` | Plantilla oficial de Railway (MySQL 8) | Volumen persistente `mysql-volume`. Solo red privada: `mysql.railway.internal:3306`, sin acceso público |

Cada `git push` a `main` vuelve a construir y desplegar la aplicación. `railway.json` define el chequeo de salud (`/api/v1/salud`, 120 s) y el reinicio automático si el proceso falla (hasta 5 intentos).

## Variables del servicio `cryptowallet-app`

| Variable | Valor |
|---|---|
| `DATABASE_URL` | `mysql+pymysql://${{MySQL.MYSQLUSER}}:${{MySQL.MYSQLPASSWORD}}@${{MySQL.MYSQLHOST}}:${{MySQL.MYSQLPORT}}/cryptowallet_educativa?charset=utf8mb4` (referencias de Railway; la contraseña no queda escrita) |
| `SECRET_KEY` | Valor aleatorio de 64 caracteres hexadecimales (`secrets.token_hex(32)`) |
| `CLAVE_SERVICIO` | Valor aleatorio de 48 caracteres hexadecimales (`secrets.token_hex(24)`) |
| `HORAS_TOKEN` | `8` |
| `PORT` | La define Railway (8080) |

## Pasos para desplegar desde cero

1. Railway → **New Project** → **GitHub Repository** → `dacq7-sena/cryptowallet-app`. Si la organización no aparece, use **Configure GitHub App** para darle acceso al repositorio.
2. En el proyecto: **+ Create** → **Database** → **MySQL**.
3. En `cryptowallet-app` → **Variables** → **Raw Editor**: pegue las variables de la tabla anterior → **Deploy**.
4. `cryptowallet-app` → **Settings** → **Networking** → **Generate Domain** (puerto 8080).
5. Carga inicial de la base de datos (una sola vez):
   - En `MySQL` → **Settings** → **Networking** → **Add Public Access** → **Deploy**, y copie `MYSQL_PUBLIC_URL`.
   - Desde la raíz del repositorio, con el cliente `mysql`, ejecute los scripts `backend/sql/01_...`, `02_...` y `03_...` contra esa dirección.
   - Ejecute `flask --app app demo` con `DATABASE_URL` apuntando a esa misma dirección.
   - **Quite el acceso público** de MySQL cuando termine.
6. Verifique: `curl https://cryptowallet-app-production.up.railway.app/api/v1/salud` → `{"estado":"ok","base_datos":"disponible"}`.

## Operación

| Tarea | Cómo |
|---|---|
| Ver registros | `cryptowallet-app` → **Deployments** → **View logs** (Gunicorn escribe cada petición) |
| Volver a una versión anterior | **Deployments** → historial → **Redeploy** sobre el despliegue deseado |
| Actualizar precios desde CoinGecko | `POST /api/v1/criptomonedas/actualizar-precios` con el encabezado `X-Api-Key: <CLAVE_SERVICIO>` |
| Copias de seguridad | `MySQL` → **Backups** |
| Retirar el despliegue | Borrar el proyecto en **Settings** → **Danger** |
