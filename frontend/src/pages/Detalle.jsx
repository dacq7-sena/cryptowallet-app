import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { GraficoLinea } from "../components/Graficos.jsx";
import { Variacion } from "../components/Variacion.jsx";
import { useApp } from "../hooks/useApp.js";
import { CRIPTOMONEDAS, PERIODOS, serieDePrecios } from "../data/datos.js";
import { formatoCantidad, formatoDinero } from "../utils/formato.js";

/** RF04 - Detalle de una criptomoneda, leída del parámetro :simbolo de la ruta. */
export default function Detalle() {
  const { simbolo } = useParams();
  const { usuario, detallePrecios } = useApp();
  const [periodo, setPeriodo] = useState("7 D");

  const cripto = CRIPTOMONEDAS.find((c) => c.simbolo === simbolo?.toUpperCase());
  // Un símbolo que no existe en el catálogo vuelve al mercado.
  if (!cripto) return <Navigate to="/mercado" replace />;

  const { precio, variacion24h } = detallePrecios[cripto.simbolo];
  const serie = serieDePrecios(cripto, periodo, precio);
  const tengo = usuario.posiciones[cripto.simbolo] || 0;

  return (
    <>
      <Link to="/mercado" className="enlace volver">
        ← Volver al mercado
      </Link>
      <h1>
        {cripto.nombre} <span className="texto-suave">({cripto.simbolo})</span>
      </h1>
      <p className="precio-grande">
        {formatoDinero(precio)} <Variacion valor={variacion24h} sufijo=" (24 h)" />
      </p>

      <div className="rejilla rejilla--mercado">
        <section className="tarjeta" aria-label={`Gráfico de precio de ${cripto.nombre}`}>
          <div className="periodos" role="group" aria-label="Periodo del gráfico">
            {Object.keys(PERIODOS).map((p) => (
              <button
                key={p}
                type="button"
                className={`periodo ${p === periodo ? "periodo--activo" : ""}`}
                aria-pressed={p === periodo}
                onClick={() => setPeriodo(p)}
              >
                {p}
              </button>
            ))}
          </div>
          <GraficoLinea
            datos={serie.datos}
            etiquetas={serie.etiquetas}
            titulo={`Precio de ${cripto.nombre}, periodo ${periodo}`}
            alto={240}
          />
        </section>

        <aside className="lateral">
          <dl className="tarjeta datos">
            <dt>Capitalización</dt>
            <dd>$ {cripto.capitalizacion}</dd>
            <dt>Volumen 24 h</dt>
            <dd>$ {cripto.volumen}</dd>
            <dt>Máximo del periodo</dt>
            <dd>{formatoDinero(Math.max(...serie.datos))}</dd>
            <dt>Mínimo del periodo</dt>
            <dd>{formatoDinero(Math.min(...serie.datos))}</dd>
          </dl>
          <p className="aviso aviso--estatico">
            {tengo > 0 ? (
              <>
                Tienes {formatoCantidad(tengo)} {cripto.simbolo} (≈ {formatoDinero(tengo * precio)})
              </>
            ) : (
              <>Aún no tienes {cripto.simbolo}.</>
            )}
          </p>
          <Link to={`/simular?cripto=${cripto.simbolo}`} className="boton boton--primario boton--bloque">
            Simular compra o venta
          </Link>
          <Link to={`/aprender/${cripto.leccion}`} className="enlace centrado">
            Ir a la lección relacionada
          </Link>
        </aside>
      </div>
    </>
  );
}
