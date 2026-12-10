# Ambientes de desarrollo y pruebas

## Ambiente de desarrollo

| Elemento | Configuración |
|---|---|
| Sistema operativo | Ubuntu (x86_64) |
| IDE | Visual Studio Code, con las extensiones recomendadas en `.vscode/extensions.json`: Python, Black Formatter, Flake8, ESLint, Prettier y Vitest |
| Control de versiones | Git 2.53 y GitHub (organización `dacq7-sena`), con mensajes en formato Conventional Commits |
| Back-end | Python 3.14 en un entorno virtual `backend/.venv`; Flask con `--debug` (recarga automática) en http://127.0.0.1:5000 |
| Front-end | Node.js 24 (nvm) y npm 11; servidor de Vite en http://localhost:5173 con proxy `/api` → `http://127.0.0.1:5000` |
| Base de datos | MySQL 8.4 local, base `cryptowallet_educativa`, usuario `cryptowallet` |
| Configuración | `backend/.env` (copiado de `.env.example`): `SECRET_KEY`, `DATABASE_URL`, `CLAVE_SERVICIO`, `HORAS_TOKEN`, `FRONTEND_DIST` |
| Depuración | `.vscode/launch.json`: «Back-end: Flask (depuración)» con puntos de interrupción |
| Tareas | `.vscode/tasks.json`: pruebas del back-end y del front-end, servidor de Vite y compilación |

### Configuración del servidor de base de datos

```sql
-- Como administrador (sudo mysql)
SOURCE backend/sql/01_cryptowallet_educativa_modelo_fisico.sql;
SOURCE backend/sql/02_restricciones_check.sql;
SOURCE backend/sql/03_datos_prueba.sql;
CREATE USER IF NOT EXISTS 'cryptowallet'@'localhost' IDENTIFIED BY 'CryptoWallet2026';
GRANT ALL ON cryptowallet_educativa.* TO 'cryptowallet'@'localhost';
```

Cadena de conexión en `backend/.env`:

```
DATABASE_URL=mysql+pymysql://cryptowallet:CryptoWallet2026@localhost:3306/cryptowallet_educativa?charset=utf8mb4
```

`SQLALCHEMY_ENGINE_OPTIONS = {"pool_pre_ping": True}` revisa la conexión antes de usarla. Así se evitan errores cuando MySQL cierra conexiones inactivas.

### Configuración del servidor de aplicaciones

| Modo | Servidor | Detalle |
|---|---|---|
| Desarrollo | Servidor de Flask (`flask run --debug`) + servidor de Vite | Recarga en caliente de los dos módulos |
| Producción local | Servidor de Flask entregando `frontend/dist/index.html` en `/` | Un solo proceso y un solo puerto (5000) |
| Producción en un servidor | `gunicorn "app:create_app()"` detrás de Nginx con HTTPS | Recomendado al publicar. `SECRET_KEY` y `CLAVE_SERVICIO` deben ser aleatorias |

## Ambiente de pruebas

| Tipo de prueba | Herramienta | Configuración | Resultado |
|---|---|---|---|
| Unitarias del back-end | pytest 8 | `ConfigPruebas`: SQLite en memoria, claves fijas y CoinGecko simulado. Cada prueba crea y borra su base | 62 aprobadas |
| Unitarias del front-end | Vitest 3 + Testing Library + jsdom | DOM simulado, `fetch` simulado con `vi.fn()` y `sessionStorage` limpio en cada prueba | 31 aprobadas |
| API completa | Postman 11 / Newman | Entorno «CryptoWallet - Local» contra MySQL | 104 verificaciones aprobadas |
| Integración (navegador) | Playwright (Chromium) | Flujo completo contra Flask + MySQL: ingreso, compra, portafolio, historial, lección leída, registro | Sin errores |
| Estándar de código | Black, Flake8, ESLint, Prettier | `pyproject.toml`, `.flake8`, `eslint.config.js`, `.prettierrc.json` | Sin advertencias |
| Integración continua | GitHub Actions | `.github/workflows/ci.yml`: Python 3.12 y Node 24 en Ubuntu | En cada push |
