import { Variacion } from "./Variacion.jsx";

/** Tarjeta con un dato importante (saldo, valor del portafolio, ganancia). */
export function TarjetaMetrica({ titulo, valor, variacion = null }) {
  return (
    <div className="tarjeta dato">
      <span className="dato__titulo">{titulo}</span>
      <span className="dato__valor">{valor}</span>
      {variacion !== null && <Variacion valor={variacion} />}
    </div>
  );
}
