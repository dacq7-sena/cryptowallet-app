# Arquitectura de CryptoWallet Educativa

## Requisitos funcionales

| Código | Requisito | Front-end (página) | Back-end (endpoint) |
|---|---|---|---|
| RF01 | Registrar usuario con saldo educativo de USD 10.000 | Registro | `POST /auth/registro` |
| RF02 | Iniciar y cerrar sesión | Ingreso, menú «Salir» | `POST /auth/login`, `GET /usuarios/me` |
| RF03 | Consultar precios de criptomonedas | Mercado | `GET /criptomonedas` |
| RF04 | Ver el detalle de una criptomoneda | Detalle | `GET /criptomonedas/{simbolo}` |
| RF05 | Simular compra y venta | Simular | `POST /operaciones` |
| RF06 | Ver el portafolio | Portafolio | `GET /portafolio` |
| RF07 | Consultar el historial de operaciones | Historial | `GET /operaciones` |
| RF08 | Estudiar contenido educativo | Aprender, Lección | `GET /contenidos`, `POST /contenidos/{id}/consultas` |

## Capas

![Capas](diagramas/capas.png)

| Capa | Ubicación | Responsabilidad |
|---|---|---|
| Presentación | `frontend/src/pages`, `components`, `context`, `hooks` | Pantallas, formularios, validación inmediata y navegación |
| Integración | `frontend/src/servicios/http.js`, `api.js`, `adaptadores.js` | Comunicación HTTP con la API, token, errores y traducción de datos |
| Servicios web | `backend/app/api`, `seguridad.py`, `esquemas.py`, `errores.py` | Endpoints REST, autenticación, validación de entrada y formato de error |
| Negocio | `backend/app/servicios` | Reglas del simulador: saldo, tenencia, precios y portafolio |
| Datos | `backend/app/modelos.py`, MySQL | Mapeo objeto-relacional y persistencia |

## Componentes

![Componentes](diagramas/componentes.png)

## Paquetes

![Paquetes](diagramas/paquetes.png)

## Clases del dominio

![Clases](diagramas/clases.png)

## Mapa de navegación

![Navegación](diagramas/navegacion.png)

## Patrones de diseño

| Patrón | Dónde | Para qué |
|---|---|---|
| Application Factory | `backend/app/__init__.py` (`create_app`) | Crea la aplicación con distinta configuración (desarrollo, pruebas) |
| Blueprints (módulos) | `backend/app/api/*.py`, `web.py` | Cada recurso REST es un módulo independiente |
| Capa de servicios | `backend/app/servicios` | Separa las reglas de negocio de los controladores HTTP |
| Active Record / ORM | `backend/app/modelos.py` | Las clases representan las tablas de MySQL |
| DTO / esquema | `backend/app/esquemas.py`, `serializadores.py` | Valida la entrada y define la forma exacta de la salida |
| Decorador | `requiere_token`, `requiere_clave_servicio` | Agrega la seguridad a un endpoint sin repetir código |
| Adapter | `frontend/src/servicios/adaptadores.js` | Aísla los componentes de los nombres de campos de la API |
| Provider / Context | `frontend/src/context/AppContext.jsx` | Estado global compartido por todas las páginas |
| Custom hooks | `usePrecios`, `useFormulario`, `useApp` | Lógica reutilizable de estado |
| Error Boundary | `frontend/src/components/LimiteErrores.jsx` | Evita que un fallo de una pantalla cierre toda la aplicación |

## Mecanismos de seguridad

| Mecanismo | Implementación |
|---|---|
| Contraseñas cifradas | Hash con sal (`werkzeug.security`, algoritmo scrypt). La contraseña nunca viaja en las respuestas |
| Autenticación | Token firmado con `itsdangerous` (8 h) en `Authorization: Bearer`. En el navegador se guarda en `sessionStorage` y se borra al recibir 401 |
| Autorización | Cada usuario solo ve sus datos (el id sale del token, no de la URL). Pedir la operación de otro usuario devuelve 404 |
| Servicio interno | `X-Api-Key` comparada con `hmac.compare_digest` para la actualización de precios |
| Validación | Doble: en el navegador (respuesta inmediata) y en la API con marshmallow (`unknown=RAISE`) |
| Inyección SQL | Consultas parametrizadas del ORM SQLAlchemy |
| Secretos | `.env` fuera del repositorio (`.gitignore`); en el repositorio solo `.env.example` |
| Mismo origen | Flask entrega el front-end y la API desde el mismo dominio. CORS solo para orígenes configurados |
| Base de datos | Usuario `cryptowallet` con permisos solo sobre su base, no `root` |

## Librerías y frameworks por capa

| Capa | Framework / librería | Versión |
|---|---|---|
| Presentación | React, React DOM | 19.3 |
| Presentación | React Router DOM | 7.18 |
| Integración | Fetch API (nativa del navegador) | — |
| Construcción del front-end | Vite, @vitejs/plugin-react, vite-plugin-singlefile | 7.3 |
| Pruebas del front-end | Vitest, Testing Library, jsdom | 3.2 |
| Calidad del front-end | ESLint, Prettier | 9.39 / 3.10 |
| Servicios web | Flask | 3.1.0 |
| Validación | marshmallow | 3.26.1 |
| Seguridad | itsdangerous, Werkzeug (incluidos con Flask) | 2.2 / 3.1 |
| Datos | Flask-SQLAlchemy, SQLAlchemy, PyMySQL, cryptography | 3.1.1 / 2.0.36 / 1.1.1 |
| Configuración | python-dotenv | 1.0.1 |
| Pruebas del back-end | pytest | 8.3.4 |
| Calidad del back-end | Black, Flake8 | 24.10 / 7.1 |
| Documentación de la API | OpenAPI 3.0.3, Swagger UI | — |
| Base de datos | MySQL | 8.4 |
