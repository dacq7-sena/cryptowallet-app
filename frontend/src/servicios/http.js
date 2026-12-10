/**
 * Cliente HTTP de la API REST (capa de integración front-end ↔ back-end).
 *
 * - Antepone la URL base (VITE_API_URL o "/api/v1", el mismo servidor que entrega la app).
 * - Envía el token en el encabezado Authorization: Bearer <token>.
 * - Convierte las respuestas de error de la API, {"error": {codigo, mensaje, detalles}},
 *   en un ErrorApi que las páginas muestran sin conocer los detalles de HTTP.
 */

export const URL_API = (import.meta.env.VITE_API_URL || "/api/v1").replace(/\/$/, "");
const CLAVE_TOKEN = "cryptowallet_token";
const TIEMPO_MAXIMO_MS = 10000;

/** Error de la API con el código HTTP, el código de la API y los detalles por campo. */
export class ErrorApi extends Error {
  constructor(estado, codigo, mensaje, detalles = null) {
    super(mensaje);
    this.name = "ErrorApi";
    this.estado = estado;
    this.codigo = codigo;
    this.detalles = detalles;
  }
}

// ---------------------------------------------------------------------------------------
// Token de sesión. Se guarda en sessionStorage: dura mientras la pestaña esté abierta y no
// queda en el equipo al cerrar el navegador.
// ---------------------------------------------------------------------------------------

export function leerToken() {
  try {
    return sessionStorage.getItem(CLAVE_TOKEN);
  } catch {
    return null;
  }
}

export function guardarToken(token) {
  try {
    if (token) sessionStorage.setItem(CLAVE_TOKEN, token);
    else sessionStorage.removeItem(CLAVE_TOKEN);
  } catch {
    // Almacenamiento bloqueado: la sesión dura solo hasta recargar la página.
  }
}

/** Arma un mensaje legible: el mensaje general y, si hay, el primer detalle por campo. */
export function mensajeDeError(cuerpo, estado) {
  const error = cuerpo?.error;
  if (!error) return `El servidor respondió con un error (${estado}).`;
  const primero = error.detalles && Object.values(error.detalles).flat()[0];
  return primero && typeof primero === "string" ? `${error.mensaje} ${primero}` : error.mensaje;
}

/**
 * Realiza una petición a la API y devuelve el JSON de la respuesta (o null si no tiene).
 * @param {string} ruta Ruta relativa a la URL base, por ejemplo "/portafolio".
 * @param {{ metodo?: string, cuerpo?: object, conToken?: boolean }} opciones
 */
export async function peticion(ruta, { metodo = "GET", cuerpo, conToken = true } = {}) {
  const encabezados = { Accept: "application/json" };
  if (cuerpo !== undefined) encabezados["Content-Type"] = "application/json";
  const token = conToken ? leerToken() : null;
  if (token) encabezados.Authorization = `Bearer ${token}`;

  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), TIEMPO_MAXIMO_MS);
  let respuesta;
  try {
    respuesta = await fetch(`${URL_API}${ruta}`, {
      method: metodo,
      headers: encabezados,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      signal: controlador.signal,
    });
  } catch {
    throw new ErrorApi(0, "SIN_CONEXION", "No hay conexión con el servidor. Intenta de nuevo.");
  } finally {
    clearTimeout(temporizador);
  }

  if (respuesta.status === 204) return null;
  const datos = await respuesta.json().catch(() => null);
  if (!respuesta.ok) {
    // Token vencido o inválido: se descarta para que la app pida iniciar sesión otra vez.
    if (respuesta.status === 401 && token) guardarToken(null);
    throw new ErrorApi(
      respuesta.status,
      datos?.error?.codigo ?? "ERROR",
      mensajeDeError(datos, respuesta.status),
      datos?.error?.detalles ?? null,
    );
  }
  return datos;
}
