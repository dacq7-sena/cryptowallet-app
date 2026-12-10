# CryptoWallet Educativa – Front-end en React

Evidencia **GA7-220501096-AA4-EV03. Componente front-end del proyecto formativo y proyectos de clase**
Aprendiz: Diego Alejandro Correa Quiroz · Ficha 3336218 · Tecnólogo en Análisis y Desarrollo de Software (SENA)

Front-end web de CryptoWallet Educativa, la plataforma para aprender a invertir en criptomonedas con un saldo simulado de USD 10.000. Está construido con **React 19**, **Vite 7** y **React Router 7**. Sigue los prototipos del proyecto (GA6-AA3) y los componentes definidos en la evidencia GA7-AA4-EV02.

![Mercado](docs/capturas/03_mercado.jpg)

## Cómo ejecutarlo

Requisitos: Node.js 20 o superior.

```bash
npm install
npm run dev        # servidor de desarrollo: http://localhost:5173
```

Cuenta de demostración: **laura.gomez@correo.com / Demo2026**. También se puede crear una cuenta nueva.

Otros comandos:

| Comando | Qué hace |
|---|---|
| `npm run build` | Compila en `dist/index.html`, un solo archivo que se abre con doble clic |
| `npm test` | Ejecuta las pruebas unitarias y de componentes (Vitest) |
| `npm run lint` | Revisa el código con ESLint |
| `npm run formato` | Da formato al código con Prettier |

## Requisitos funcionales cubiertos

| Código | Requisito | Página y ruta | Componentes principales |
|---|---|---|---|
| RF01 | Registro de usuarios | `Registro` – `/registro` | CampoFormulario, Alerta, useFormulario, validarRegistro |
| RF02 | Inicio y cierre de sesión | `Login` – `/login`, botón Salir | AppProvider, Protegida, Layout |
| RF03 | Consulta de precios | `Mercado` – `/mercado` | usePrecios (CoinGecko), Variacion, TarjetaMetrica, GraficoLinea |
| RF04 | Detalle de una criptomoneda | `Detalle` – `/mercado/:simbolo` | GraficoLinea con periodos 1 D, 7 D, 1 M y 1 A |
| RF05 | Simulación de compras y ventas | `Simular` – `/simular?cripto=BTC` | DialogoConfirmacion, CampoFormulario, validarOperacion |
| RF06 | Portafolio | `Portafolio` – `/portafolio` | TarjetaMetrica, GraficoTorta, Alerta |
| RF07 | Historial de operaciones | `Historial` – `/historial` | Paginacion, filtro por tipo, exportación a CSV |
| RF08 | Contenido educativo | `Aprender` – `/aprender`, `Leccion` – `/aprender/:id` | Filtro por nivel, progreso de lectura |

## Relación con los artefactos del proyecto

- **Prototipos y mockups (GA6-AA3-EV01 y EV02):** mismas pantallas, menú y guía de estilo. El menú oscuro va arriba y en celular pasa a una barra inferior. El azul marca las acciones, y el verde y el rojo solo los estados (sube o baja).
- **Componentes definidos (GA7-AA4-EV02):** en esta evidencia se implementaron los componentes que estaban "por implementar":
  - Componentes: CampoFormulario, Alerta, DialogoConfirmacion, TarjetaMetrica, Variacion, Paginacion y LimiteErrores.
  - Hooks propios: usePrecios, useFormulario y useApp.
  - Servicio de datos: `servicios/api.js`.
- **Reglas de negocio:** `servicios/reglas.js` aplica las mismas reglas que el módulo simulador en Flask (GA7-AA3):
  - cantidades mayores que cero y con máximo 8 decimales;
  - no comprar por más del saldo ni vender más de lo que se tiene;
  - montos redondeados a centavos.
- **Modelo de datos:** la usuaria de demostración tiene los mismos datos de prueba de la base de datos MySQL (saldo USD 6.697, 0,02 BTC y 0,4 ETH).

## Arquitectura

```
src/
├── main.jsx                  Punto de entrada: StrictMode, LimiteErrores, HashRouter, AppProvider
├── App.jsx                   Rutas y ruta protegida
├── context/                  AppProvider (estado global) y objeto de contexto
├── hooks/                    useApp, usePrecios, useFormulario
├── servicios/
│   ├── api.js                Acceso a datos: usuarios, sesión y precios (CoinGecko)
│   └── reglas.js             Reglas de negocio puras, con sus pruebas
├── components/               Componentes reutilizables y Layout
├── pages/                    Una página por ruta
├── data/datos.js             Catálogo de criptomonedas, lecciones y datos de referencia
├── utils/formato.js          Formato colombiano de dinero, cantidades, fechas y porcentajes
└── styles/global.css         Guía de estilo
```

Decisiones principales:

- **Precios en vivo.** `usePrecios` consulta la API pública de CoinGecko al abrir la aplicación y cada 60 segundos. Si no hay conexión, usa los precios de referencia y lo avisa en el mercado.
- **Capa de datos intercambiable.** Las páginas nunca llaman a `fetch` ni a `localStorage`; todo pasa por `servicios/api.js`. Hoy los usuarios y las operaciones se guardan en el navegador (`localStorage`), así que la sesión y el progreso se conservan al recargar. Para conectar el back-end de Flask solo hay que cambiar el cuerpo de esas funciones por llamadas a la API REST.
- **Lógica fuera de los componentes.** Las reglas del simulador son funciones puras (no modifican el estado anterior) y se prueban sin interfaz.
- **Componentes funcionales con Hooks.** El único componente de clase es `LimiteErrores`, porque React solo permite límites de error con clases.
- **HashRouter.** Las rutas van después de `#`, por lo que la aplicación compilada funciona abriendo el archivo, sin configurar un servidor.

## Estándar de codificación y comentarios

- **ESLint 9:** reglas recomendadas, reglas de Hooks, `eqeqeq` y `prefer-const`. `npm run lint` termina sin errores ni advertencias.
- **Prettier:** formato uniforme, con líneas de máximo 110 caracteres. `npm run formato:revisar` pasa sin cambios pendientes.
- **Nombres:**
  - componentes y archivos `.jsx` en PascalCase (`DialogoConfirmacion.jsx`);
  - funciones, variables y props en camelCase (`registrarOperacion`, `onConfirmar`);
  - Hooks con prefijo `use`;
  - constantes en MAYÚSCULAS (`POR_PAGINA`, `SALDO_INICIAL`).
- **Comentarios:**
  - cada componente, Hook y servicio tiene un comentario JSDoc que explica su propósito y el requisito que atiende (RF01 a RF08);
  - los comentarios en línea explican el porqué de las decisiones: la limpieza de efectos, la inmutabilidad del estado y el orden de los proveedores.
- **Accesibilidad:**
  - etiquetas conectadas a cada campo y errores anunciados con `aria-describedby` y `role="alert"`;
  - gráficos con texto alternativo;
  - enlace para saltar al contenido y navegación completa con teclado.

## Pruebas

**Pruebas automáticas** (`npm test`): 18 pruebas con Vitest y Testing Library, todas aprobadas.

- `servicios/reglas.test.js`:
  - lectura de cantidades con coma o punto;
  - validación de operaciones (cero, decimales, saldo, tenencia);
  - aplicación de compras y ventas sin mutar el estado;
  - validación del registro;
  - valor del portafolio.
- `utils/formato.test.js`: formato colombiano de dinero y porcentajes.
- `components/componentes.test.jsx`:
  - accesibilidad de CampoFormulario;
  - rol de Alerta;
  - comportamiento de Paginacion.

**Prueba de navegación:** se recorrió la aplicación compilada en Chromium, en escritorio (1280 × 800) y en celular (390 × 844). Se verificaron 31 puntos, todos correctos:

- Acceso y registro:
  - las rutas protegidas redirigen al ingreso;
  - el registro valida cada campo y rechaza correos duplicados;
  - el ingreso rechaza una contraseña incorrecta.
- Mercado y detalle:
  - el buscador filtra y avisa cuando no hay resultados;
  - el detalle cambia de periodo.
- Simulación:
  - llega con la moneda preseleccionada;
  - bloquea cantidades inválidas (`abc`, `0`, 9 decimales), compras mayores que el saldo y ventas mayores que la tenencia;
  - calcula el total estimado y pide confirmación;
  - actualiza el saldo y el portafolio.
- Historial y aprendizaje:
  - el historial se filtra por tipo;
  - las lecciones se filtran por nivel y se pueden marcar como leídas.
- Sesión y rutas:
  - la sesión y el progreso persisten al recargar;
  - las rutas inexistentes vuelven al mercado;
  - Salir cierra la sesión;
  - en celular aparece la barra inferior.

Las capturas están en `docs/capturas/`.

## Control de versiones

Proyecto versionado con Git y publicado en GitHub, con mensajes de commit en formato Conventional Commits.
