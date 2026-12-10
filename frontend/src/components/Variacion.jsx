import { claseVariacion, formatoVariacion } from "../utils/formato.js";

/** Porcentaje de cambio con signo y color. */
export function Variacion({ valor, sufijo = "" }) {
  return (
    <span className={`variacion ${claseVariacion(valor)}`}>
      {formatoVariacion(valor)}
      {sufijo}
    </span>
  );
}
