/**
 * Servicios del front-end: una función por cada endpoint de la API REST que usa la interfaz.
 *
 * Las páginas nunca llaman a fetch directamente; usan estas funciones (a través del contexto
 * global). Las respuestas se convierten al formato de la interfaz con servicios/adaptadores.js.
 */
import { guardarToken, leerToken, peticion } from "./http.js";
import { armarUsuario, mapearPrecios } from "./adaptadores.js";

/** Máximo de operaciones por página que acepta GET /operaciones. */
const POR_PAGINA = 50;

// ---------------------------------------------------------------------------------------
// Autenticación (RF01, RF02)
// ---------------------------------------------------------------------------------------

/** POST /auth/registro. La API crea el usuario con USD 10.000 y su portafolio vacío. */
export async function registrarUsuario({ nombre, correo, contrasena }) {
  await peticion("/auth/registro", {
    metodo: "POST",
    cuerpo: { nombre: nombre.trim(), correo: correo.trim(), contrasena },
    conToken: false,
  });
}

/** POST /auth/login. Guarda el token y devuelve el usuario completo. */
export async function iniciarSesion(correo, contrasena) {
  const datos = await peticion("/auth/login", {
    metodo: "POST",
    cuerpo: { correo: correo.trim(), contrasena },
    conToken: false,
  });
  guardarToken(datos.token);
  return cargarUsuario();
}

/** Al recargar la página: si hay token, recupera el usuario; si venció, devuelve null. */
export async function obtenerSesion() {
  if (!leerToken()) return null;
  try {
    return await cargarUsuario();
  } catch {
    guardarToken(null);
    return null;
  }
}

/** Cierra la sesión descartando el token (la API no guarda sesiones en el servidor). */
export function cerrarSesion() {
  guardarToken(null);
}

// ---------------------------------------------------------------------------------------
// Datos del usuario (RF05 - RF08)
// ---------------------------------------------------------------------------------------

/** GET /operaciones, recorriendo todas las páginas del historial. */
export async function obtenerOperaciones() {
  const operaciones = [];
  let pagina = 1;
  let total = 1;
  do {
    const datos = await peticion(`/operaciones?pagina=${pagina}&por_pagina=${POR_PAGINA}`);
    operaciones.push(...datos.operaciones);
    total = datos.total_paginas;
    pagina += 1;
  } while (pagina <= total);
  return operaciones;
}

/** Consulta en paralelo el perfil, el portafolio, el historial y las lecciones. */
export async function cargarUsuario() {
  const [{ usuario: perfil }, portafolio, operaciones, contenidos] = await Promise.all([
    peticion("/usuarios/me"),
    peticion("/portafolio"),
    obtenerOperaciones(),
    peticion("/contenidos"),
  ]);
  return armarUsuario(perfil, portafolio, operaciones, contenidos.contenidos);
}

/** POST /operaciones (RF05). La API valida saldo y tenencia y usa el precio actual. */
export async function registrarOperacion({ tipo, simbolo, cantidad }) {
  return peticion("/operaciones", { metodo: "POST", cuerpo: { simbolo, tipo, cantidad } });
}

/** POST /contenidos/{id}/consultas (RF08). Es idempotente: repetirla no duplica la lectura. */
export async function marcarLeccionLeida(idApi) {
  return peticion(`/contenidos/${idApi}/consultas`, { metodo: "POST" });
}

// ---------------------------------------------------------------------------------------
// Precios (RF03, RF04)
// ---------------------------------------------------------------------------------------

/** GET /criptomonedas. Devuelve { BTC: { precio, variacion24h }, ... }. */
export async function obtenerPrecios() {
  const datos = await peticion("/criptomonedas", { conToken: false });
  return mapearPrecios(datos.criptomonedas);
}
