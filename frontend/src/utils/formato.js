// Formato de números y fechas con la convención colombiana (es-CO): $ 1.234,50.
// Los formateadores Intl se crean una sola vez y se reutilizan.
const dinero = new Intl.NumberFormat("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const cantidad = new Intl.NumberFormat("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 8 });
const fecha = new Intl.DateTimeFormat("es-CO", { day: "2-digit", month: "2-digit", year: "numeric" });
const hora = new Intl.DateTimeFormat("es-CO", { hour: "numeric", minute: "2-digit" });

/** Dinero en USD; los valores menores que 1 muestran hasta 4 decimales (ADA: $ 0,98). */
export const formatoDinero = (valor) => {
  const v =
    Math.abs(valor) < 1 && valor !== 0
      ? valor.toLocaleString("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 4 })
      : dinero.format(valor);
  return `$ ${v}`;
};
/** Cantidad de criptomoneda: entre 2 y 8 decimales. */
export const formatoCantidad = (valor) => cantidad.format(valor);
/** Fecha corta: 09/12/2026. */
export const formatoFecha = (iso) => fecha.format(new Date(iso));
/** Hora de la última actualización de precios. */
export const formatoHora = (d) => (d ? hora.format(d) : "");
/** Porcentaje con signo: +1,8 %, −2,3 %. */
export const formatoVariacion = (v) =>
  `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toLocaleString("es-CO", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;

/** Clase CSS según el signo: verde si sube, rojo si baja (guía de estilo del proyecto). */
export const claseVariacion = (valor) => (valor > 0 ? "sube" : valor < 0 ? "baja" : "");
