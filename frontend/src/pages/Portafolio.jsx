import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Alerta } from "../components/Alerta.jsx";
import { GraficoTorta } from "../components/Graficos.jsx";
import { TarjetaMetrica } from "../components/TarjetaMetrica.jsx";
import { useApp } from "../hooks/useApp.js";
import { CRIPTOMONEDAS } from "../data/datos.js";
import { SALDO_INICIAL, redondearUsd } from "../servicios/reglas.js";
import { formatoCantidad, formatoDinero } from "../utils/formato.js";

/** RF06 - Portafolio: saldo, valor de las posiciones, ganancia y distribución. */
export default function Portafolio() {
  const { usuario, precios, valorPortafolio, mensaje, setMensaje } = useApp();

  // El mensaje de "operación exitosa" se muestra una sola vez: se borra al salir de la página.
  useEffect(() => () => setMensaje(null), [setMensaje]);

  const posiciones = Object.entries(usuario.posiciones)
    .map(([simbolo, cantidad]) => ({
      simbolo,
      nombre: CRIPTOMONEDAS.find((c) => c.simbolo === simbolo).nombre,
      cantidad,
      valor: cantidad * precios[simbolo],
    }))
    .sort((a, b) => b.valor - a.valor);

  const patrimonio = redondearUsd(usuario.saldo + valorPortafolio);
  const ganancia = redondearUsd(patrimonio - SALDO_INICIAL);
  const rentabilidad = Math.round((ganancia / SALDO_INICIAL) * 1000) / 10;

  return (
    <>
      <h1>Mi portafolio</h1>
      {mensaje && <Alerta tipo="exito">{mensaje}</Alerta>}
      <div className="fila-datos">
        <TarjetaMetrica titulo="Valor del portafolio" valor={formatoDinero(valorPortafolio)} />
        <TarjetaMetrica titulo="Saldo educativo" valor={formatoDinero(usuario.saldo)} />
        <TarjetaMetrica
          titulo="Ganancia o pérdida"
          valor={formatoDinero(ganancia)}
          variacion={rentabilidad}
        />
      </div>

      <div className="rejilla rejilla--mitades">
        <section aria-labelledby="t-pos">
          <h2 id="t-pos">Posiciones</h2>
          {posiciones.length === 0 ? (
            <p className="vacio">Todavía no tienes criptomonedas. Empieza con una simulación.</p>
          ) : (
            <table className="tabla tabla--responsiva">
              <thead>
                <tr>
                  <th scope="col">Criptomoneda</th>
                  <th scope="col" className="num">
                    Cantidad
                  </th>
                  <th scope="col" className="num">
                    Valor actual
                  </th>
                </tr>
              </thead>
              <tbody>
                {posiciones.map((p) => (
                  <tr key={p.simbolo}>
                    <td data-titulo="Criptomoneda">
                      <Link to={`/mercado/${p.simbolo}`} className="enlace">
                        {p.nombre} ({p.simbolo})
                      </Link>
                    </td>
                    <td data-titulo="Cantidad" className="num">
                      {formatoCantidad(p.cantidad)}
                    </td>
                    <td data-titulo="Valor actual" className="num">
                      {formatoDinero(p.valor)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <div className="botonera">
            <Link to="/historial" className="boton boton--secundario">
              Ver historial de operaciones
            </Link>
            <Link to="/simular" className="boton boton--primario">
              Nueva operación
            </Link>
          </div>
        </section>
        <section className="tarjeta" aria-labelledby="t-dist">
          <h2 id="t-dist" className="tarjeta__titulo">
            Distribución del portafolio
          </h2>
          {posiciones.length > 0 ? (
            <GraficoTorta partes={posiciones.map((p) => ({ nombre: p.simbolo, valor: p.valor }))} />
          ) : (
            <p className="vacio">Sin datos.</p>
          )}
        </section>
      </div>
    </>
  );
}
