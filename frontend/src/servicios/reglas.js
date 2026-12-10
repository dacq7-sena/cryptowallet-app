/**
 * Reglas de negocio del simulador, escritas como funciones puras (sin React ni red).
 * Al no depender de la interfaz, se prueban de forma aislada (ver reglas.test.js) y son
 * las mismas que aplica el back-end de Flask en el módulo simulador.
 */

export const SALDO_INICIAL = 10000;
export const MAX_DECIMALES = 8;

const PATRON_NOMBRE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ .'-]*$/;
const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PATRON_CONTRASENA = /^(?=.*[A-Za-zÁÉÍÓÚÑáéíóúñ])(?=.*\d).{8,64}$/;

/** Redondea a centavos para evitar errores de punto flotante (0.1 + 0.2). */
export const redondearUsd = (valor) => Math.round(valor * 100) / 100;

/**
 * Convierte el texto de una cantidad escrita en formato colombiano a número.
 * Acepta coma o punto como separador decimal: "0,005" y "0.005" -> 0.005.
 * Devuelve NaN si el texto no es un número válido.
 */
export function leerCantidad(texto) {
  const limpio = String(texto).trim().replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(limpio)) return Number.NaN;
  return Number(limpio);
}

/** Valida los campos del registro. Devuelve un objeto { campo: mensaje } con los errores. */
export function validarRegistro({ nombre, correo, contrasena, confirmar, acepta }) {
  const errores = {};
  const nombreLimpio = nombre.trim();
  if (nombreLimpio.length < 3 || nombreLimpio.length > 80) {
    errores.nombre = "El nombre debe tener entre 3 y 80 caracteres.";
  } else if (!PATRON_NOMBRE.test(nombreLimpio)) {
    errores.nombre = "El nombre solo puede tener letras y espacios.";
  }
  if (!PATRON_CORREO.test(correo.trim()) || correo.length > 120) {
    errores.correo = "Escribe un correo válido.";
  }
  if (!PATRON_CONTRASENA.test(contrasena)) {
    errores.contrasena = "Entre 8 y 64 caracteres, con letras y números.";
  }
  if (confirmar !== contrasena) errores.confirmar = "Las contraseñas no coinciden.";
  if (!acepta) errores.acepta = "Debes aceptar los términos y la política de datos.";
  return errores;
}

/**
 * Revisa si una compra o venta se puede hacer.
 * @returns {string|null} mensaje del problema, o null si la operación es válida.
 */
export function validarOperacion({ tipo, cantidad, precio, saldo, tenencia }) {
  if (!Number.isFinite(cantidad) || cantidad <= 0) return "Escribe una cantidad mayor que cero.";
  const [, decimales = ""] = String(cantidad).split(".");
  if (decimales.length > MAX_DECIMALES) return "La cantidad admite máximo 8 decimales.";
  const total = redondearUsd(cantidad * precio);
  if (total < 0.01) return "El total debe ser de al menos $ 0,01.";
  if (tipo === "COMPRA" && total > saldo) return "El total supera tu saldo educativo disponible.";
  if (tipo === "VENTA" && cantidad > tenencia) return "No tienes esa cantidad para vender.";
  return null;
}

/**
 * Aplica una operación válida sobre el usuario y devuelve un usuario NUEVO (sin mutar el
 * anterior), como exige React para detectar los cambios de estado.
 */
export function aplicarOperacion(usuario, { tipo, simbolo, cantidad, precio, fecha }) {
  const total = redondearUsd(cantidad * precio);
  const tenencia = usuario.posiciones[simbolo] || 0;
  const nuevaTenencia = Number((tenencia + (tipo === "COMPRA" ? cantidad : -cantidad)).toFixed(8));

  const posiciones = { ...usuario.posiciones, [simbolo]: nuevaTenencia };
  if (nuevaTenencia === 0) delete posiciones[simbolo]; // si vendió todo, la posición desaparece

  const operacion = { id: Date.now(), fecha, tipo, simbolo, cantidad, precio };
  return {
    ...usuario,
    saldo: redondearUsd(usuario.saldo + (tipo === "COMPRA" ? -total : total)),
    posiciones,
    operaciones: [operacion, ...usuario.operaciones],
  };
}

/** Valor en USD de las posiciones con los precios actuales. */
export function valorPosiciones(posiciones, precios) {
  return redondearUsd(
    Object.entries(posiciones).reduce((suma, [simbolo, cant]) => suma + cant * (precios[simbolo] ?? 0), 0),
  );
}
