/**
 * Adaptadores (patrón Adapter): convierten las respuestas de la API al formato que usan los
 * componentes de React. Así las páginas no dependen de los nombres de campos del back-end
 * (saldo_educativo, precio_usd, total_usd...) y un cambio en la API se corrige solo aquí.
 */
import { CRIPTOMONEDAS, LECCIONES } from "../data/datos.js";

/** Normaliza un título para comparar lecciones (sin tildes, signos ni mayúsculas). */
const clave = (texto) =>
  texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/gi, " ")
    .trim()
    .toLowerCase();

/**
 * Precios por símbolo: { BTC: { precio, variacion24h }, ... }. El precio viene de la API; la
 * variación de 24 h es de referencia (data/datos.js) porque la API no la expone.
 */
export function mapearPrecios(criptomonedas) {
  return Object.fromEntries(
    criptomonedas.map((c) => {
      const referencia = CRIPTOMONEDAS.find((r) => r.simbolo === c.simbolo);
      return [c.simbolo, { precio: c.precio_usd, variacion24h: referencia?.variacion24h ?? 0 }];
    }),
  );
}

/** Operación de la API → operación del historial del front-end. */
export const mapearOperacion = (o) => ({
  id: o.id,
  fecha: o.fecha,
  tipo: o.tipo,
  simbolo: o.simbolo,
  cantidad: o.cantidad,
  precio: o.precio_unitario_usd,
  total: o.total_usd,
});

/**
 * Relaciona las lecciones de la API (id numérico) con el texto de cada lección en el
 * front-end (id de texto), comparando los títulos. Devuelve { idTexto: idApi }.
 */
export function relacionarLecciones(contenidos) {
  const relacion = {};
  for (const leccion of LECCIONES) {
    const encontrada = contenidos.find((c) => clave(c.titulo) === clave(leccion.titulo));
    if (encontrada) relacion[leccion.id] = encontrada.id;
  }
  return relacion;
}

/**
 * Arma el usuario que consume la interfaz a partir de cuatro respuestas de la API:
 * GET /usuarios/me, GET /portafolio, GET /operaciones y GET /contenidos.
 */
export function armarUsuario(perfil, portafolio, operaciones, contenidos) {
  const relacion = relacionarLecciones(contenidos);
  const leidasApi = new Set(contenidos.filter((c) => c.consultado).map((c) => c.id));
  return {
    id: perfil.id,
    nombre: perfil.nombre,
    correo: perfil.correo,
    saldo: portafolio.saldo_disponible_usd,
    posiciones: Object.fromEntries(portafolio.posiciones.map((p) => [p.simbolo, p.cantidad])),
    operaciones: operaciones.map(mapearOperacion),
    leidas: Object.keys(relacion).filter((idTexto) => leidasApi.has(relacion[idTexto])),
    relacionLecciones: relacion,
  };
}
