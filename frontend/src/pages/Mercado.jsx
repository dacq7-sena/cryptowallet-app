import { useState } from "react";
import { Link } from "react-router-dom";
import { GraficoLinea } from "../components/Graficos.jsx";
import { Icono } from "../components/Iconos.jsx";
import { TarjetaMetrica } from "../components/TarjetaMetrica.jsx";
import { Variacion } from "../components/Variacion.jsx";
import { useApp } from "../hooks/useApp.js";
import { CRIPTOMONEDAS, serieDePrecios } from "../data/datos.js";
import { formatoDinero, formatoHora } from "../utils/formato.js";

/** RF03 - Mercado: precios actuales, variación en 24 horas y buscador. */
export default function Mercado() {
  const { usuario, detallePrecios, enVivo, actualizado } = useApp();
  const [buscar, setBuscar] = useState("");

  // El filtro se calcula en cada renderizado; no hace falta guardarlo en el estado.
  const texto = buscar.toLowerCase().trim();
  const lista = CRIPTOMONEDAS.filter((c) => `${c.nombre} ${c.simbolo}`.toLowerCase().includes(texto));
  const btc = CRIPTOMONEDAS[0];
  const serieBtc = serieDePrecios(btc, "7 D", detallePrecios.BTC.precio);

  return (
    <>
      <div className="cabecera">
        <div>
          <h1>Hola, {usuario.nombre.split(" ")[0]}</h1>
          <p className="texto-suave">
            {enVivo
              ? `Precios en tiempo real (fuente: CoinGecko) · actualizado ${formatoHora(actualizado)}`
              : "Precios de referencia (sin conexión con CoinGecko)"}
          </p>
        </div>
        <TarjetaMetrica titulo="Saldo educativo" valor={formatoDinero(usuario.saldo)} />
      </div>

      <div className="rejilla rejilla--mercado">
        <section aria-labelledby="t-precios">
          <h2 id="t-precios" className="solo-lectores">
            Precios de criptomonedas
          </h2>
          <label className="buscador">
            <span className="solo-lectores">Buscar criptomoneda</span>
            <input
              type="search"
              placeholder="Buscar criptomoneda..."
              maxLength={30}
              value={buscar}
              onChange={(e) => setBuscar(e.target.value)}
            />
            <Icono nombre="buscar" tam={18} />
          </label>

          <table className="tabla tabla--responsiva">
            <thead>
              <tr>
                <th scope="col">Criptomoneda</th>
                <th scope="col">Símbolo</th>
                <th scope="col" className="num">
                  Precio (USD)
                </th>
                <th scope="col" className="num">
                  24 h
                </th>
                <th scope="col">
                  <span className="solo-lectores">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {lista.map((c) => (
                <tr key={c.simbolo}>
                  <td data-titulo="Criptomoneda">
                    <strong>{c.nombre}</strong>
                  </td>
                  <td data-titulo="Símbolo">{c.simbolo}</td>
                  <td data-titulo="Precio" className="num">
                    {formatoDinero(detallePrecios[c.simbolo].precio)}
                  </td>
                  <td data-titulo="24 h" className="num">
                    <Variacion valor={detallePrecios[c.simbolo].variacion24h} />
                  </td>
                  <td className="acciones">
                    <Link
                      to={`/mercado/${c.simbolo}`}
                      className="boton boton--secundario boton--chico"
                      aria-label={`Ver detalle de ${c.nombre}`}
                    >
                      Ver
                    </Link>
                    <Link
                      to={`/simular?cripto=${c.simbolo}`}
                      className="boton boton--primario boton--chico"
                      aria-label={`Simular operación con ${c.nombre}`}
                    >
                      Simular
                    </Link>
                  </td>
                </tr>
              ))}
              {lista.length === 0 && (
                <tr>
                  <td colSpan={5} className="vacio">
                    No hay criptomonedas que coincidan con «{buscar}».
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <p className="nota">Los precios se actualizan cada 60 segundos.</p>
        </section>

        <aside className="lateral">
          <section className="tarjeta" aria-labelledby="t-btc">
            <h2 id="t-btc" className="tarjeta__titulo">
              Bitcoin (BTC) · últimos 7 días
            </h2>
            <GraficoLinea
              datos={serieBtc.datos}
              etiquetas={serieBtc.etiquetas}
              titulo="Precio de Bitcoin en los últimos 7 días"
            />
          </section>
          <Link to="/portafolio" className="boton boton--secundario boton--bloque">
            Ver mi portafolio
          </Link>
        </aside>
      </div>

      <Link to="/aprender/que-es-una-criptomoneda" className="aviso">
        Aprende antes de invertir: <strong>¿Qué es una criptomoneda?</strong>
      </Link>
    </>
  );
}
