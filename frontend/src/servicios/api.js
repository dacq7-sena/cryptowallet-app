/**
 * Capa de acceso a datos del front-end.
 *
 * Las páginas nunca llaman a fetch ni a localStorage directamente: usan estas funciones.
 * Hoy los usuarios y sus operaciones se guardan en el navegador (localStorage) para que el
 * front-end funcione solo; cuando el back-end exponga su API REST, basta con cambiar el
 * cuerpo de estas funciones por llamadas fetch a VITE_API_URL sin tocar los componentes.
 *
 * Los precios sí se consultan en vivo a la API pública de CoinGecko. Si no hay conexión,
 * se usan los precios de referencia de data/datos.js.
 */
import { CRIPTOMONEDAS, USUARIO_DEMO } from "../data/datos.js";
import { SALDO_INICIAL } from "./reglas.js";

const CLAVE_ALMACEN = "cryptowallet_react_v1";
const URL_COINGECKO = "https://api.coingecko.com/api/v3/simple/price";
const TIEMPO_MAXIMO_MS = 6000;

// ---------------------------------------------------------------------------------------
// Almacenamiento local (simula la base de datos mientras se conecta la API de Flask)
// ---------------------------------------------------------------------------------------

function leerAlmacen() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_ALMACEN));
    if (guardado?.cuentas) return guardado;
  } catch {
    // localStorage no disponible o con datos dañados: se empieza de cero.
  }
  return { cuentas: [USUARIO_DEMO], sesion: null };
}

function escribirAlmacen(almacen) {
  try {
    localStorage.setItem(CLAVE_ALMACEN, JSON.stringify(almacen));
  } catch {
    // Navegación privada o sin espacio: la aplicación sigue funcionando en memoria.
  }
}

/** Quita la contraseña antes de entregar el usuario a la interfaz. */
const sinContrasena = ({ contrasena: _omitida, ...usuario }) => usuario;

/** Simula la demora de una petición HTTP para que la interfaz maneje estados de carga. */
const esperar = (ms = 200) => new Promise((resolver) => setTimeout(resolver, ms));

// ---------------------------------------------------------------------------------------
// Usuarios y sesión
// ---------------------------------------------------------------------------------------

/** Registra un usuario con el saldo inicial. Equivale a POST /api/usuarios. */
export async function registrarUsuario({ nombre, correo, contrasena }) {
  await esperar();
  const almacen = leerAlmacen();
  const correoNormal = correo.trim().toLowerCase();
  if (almacen.cuentas.some((c) => c.correo.toLowerCase() === correoNormal)) {
    throw new Error("Ya existe una cuenta con ese correo.");
  }
  // Nota: en este adaptador local la contraseña queda en el navegador solo para la
  // demostración; el back-end de Flask la guarda cifrada.
  almacen.cuentas.push({
    nombre: nombre.trim(),
    correo: correoNormal,
    contrasena,
    saldo: SALDO_INICIAL,
    posiciones: {},
    operaciones: [],
    leidas: [],
  });
  escribirAlmacen(almacen);
}

/** Inicia sesión. Equivale a POST /api/sesion. */
export async function iniciarSesion(correo, contrasena) {
  await esperar();
  const almacen = leerAlmacen();
  const cuenta = almacen.cuentas.find(
    (c) => c.correo.toLowerCase() === correo.trim().toLowerCase() && c.contrasena === contrasena,
  );
  if (!cuenta) throw new Error("Correo o contraseña incorrectos.");
  almacen.sesion = cuenta.correo;
  escribirAlmacen(almacen);
  return sinContrasena(cuenta);
}

/** Devuelve el usuario con sesión activa, si lo hay (al recargar la página). */
export function obtenerSesion() {
  const almacen = leerAlmacen();
  const cuenta = almacen.cuentas.find((c) => c.correo === almacen.sesion);
  return cuenta ? sinContrasena(cuenta) : null;
}

/** Cierra la sesión. Equivale a DELETE /api/sesion. */
export function cerrarSesion() {
  const almacen = leerAlmacen();
  almacen.sesion = null;
  escribirAlmacen(almacen);
}

/** Guarda los cambios del usuario (saldo, posiciones, operaciones, lecciones leídas). */
export function guardarUsuario(usuario) {
  const almacen = leerAlmacen();
  almacen.cuentas = almacen.cuentas.map((c) => (c.correo === usuario.correo ? { ...c, ...usuario } : c));
  escribirAlmacen(almacen);
}

// ---------------------------------------------------------------------------------------
// Precios
// ---------------------------------------------------------------------------------------

/** Precios de referencia (sin conexión): { BTC: { precio, variacion24h }, ... }. */
export function preciosDeReferencia() {
  return Object.fromEntries(
    CRIPTOMONEDAS.map((c) => [c.simbolo, { precio: c.precio, variacion24h: c.variacion24h }]),
  );
}

/**
 * Consulta los precios actuales en CoinGecko.
 * @returns {Promise<{ precios: object, enVivo: boolean }>}
 */
export async function obtenerPrecios() {
  const ids = CRIPTOMONEDAS.map((c) => c.idCoingecko).join(",");
  const url = `${URL_COINGECKO}?ids=${ids}&vs_currencies=usd&include_24hr_change=true`;
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), TIEMPO_MAXIMO_MS);
  try {
    const respuesta = await fetch(url, { signal: controlador.signal });
    if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
    const datos = await respuesta.json();
    const precios = preciosDeReferencia();
    for (const c of CRIPTOMONEDAS) {
      const dato = datos[c.idCoingecko];
      if (dato?.usd) {
        precios[c.simbolo] = {
          precio: dato.usd,
          variacion24h: Math.round((dato.usd_24h_change ?? 0) * 10) / 10,
        };
      }
    }
    return { precios, enVivo: true };
  } catch {
    // Sin internet, límite de peticiones o API caída: se usan los precios de referencia.
    return { precios: preciosDeReferencia(), enVivo: false };
  } finally {
    clearTimeout(temporizador);
  }
}
