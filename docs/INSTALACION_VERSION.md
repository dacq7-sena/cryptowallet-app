# CryptoWallet Educativa – instalación de la versión compilada

Este paquete trae la aplicación lista para ejecutar, sin compilar nada:

| Archivo | Contenido |
|---|---|
| `cryptowallet_educativa_api-<versión>-py3-none-any.whl` | Back-end (Flask): API REST y servidor de la aplicación |
| `frontend/index.html` | Front-end en React compilado (un solo archivo) |
| `sql/*.sql` | Scripts de la base de datos MySQL (modelo, restricciones y datos de prueba) |
| `.env.example` | Plantilla de la configuración |

## Pasos (Linux, Python 3.11 o superior, MySQL 8)

```bash
# 1. Base de datos
sudo mysql < sql/01_cryptowallet_educativa_modelo_fisico.sql
sudo mysql < sql/02_restricciones_check.sql
sudo mysql < sql/03_datos_prueba.sql
sudo mysql -e "CREATE USER IF NOT EXISTS 'cryptowallet'@'localhost' IDENTIFIED BY 'CryptoWallet2026';
               GRANT ALL ON cryptowallet_educativa.* TO 'cryptowallet'@'localhost';"

# 2. Back-end
python3 -m venv .venv && source .venv/bin/activate
pip install cryptowallet_educativa_api-*.whl
cp .env.example .env    # cambie SECRET_KEY y CLAVE_SERVICIO
echo "FRONTEND_DIST=$PWD/frontend" >> .env

# 3. Ejecutar
flask --app app demo    # contraseña Demo2026 para la usuaria de prueba
flask --app app run
```

Abra http://127.0.0.1:5000/ e ingrese con **laura.gomez@correo.com / Demo2026**.
La documentación de la API está en http://127.0.0.1:5000/docs.
