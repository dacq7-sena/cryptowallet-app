import { useState } from "react";
import { Link } from "react-router-dom";
import { Paginacion } from "../components/Paginacion.jsx";
import { useApp } from "../hooks/useApp.js";
import { CRIPTOMONEDAS } from "../data/datos.js";
import { formatoCantidad, formatoDinero, formatoFecha } from "../utils/formato.js";

// Cantidad de operaciones por página; evita tablas largas en el celular.
const POR_PAGINA = 5;

/** RF07 - Historial de operaciones con filtro por tipo, paginación y exportación a CSV. */
export default function Historial() {
  const { usuario } = useApp();
  const [tipo, setTipo] = useState("TODAS");
  const [pagina, setPagina] = useState(1);
  const ops = usuario.operaciones.filter((o) => tipo === "TODAS" || o.tipo === tipo);
  const paginas = Math.max(1, Math.ceil(ops.length / POR_PAGINA));
  const visibles = ops.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const nombre = (s) => CRIPTOMONEDAS.find((c) => c.simbolo === s).nombre;

  // Genera un archivo CSV en el navegador y lo descarga, sin pasar por el servidor.
  const exportar = () => {
    const filas = [
      ["fecha", "tipo", "criptomoneda", "cantidad", "precio_unitario", "total"],
      ...ops.map((o) => [
        o.fecha.slice(0, 10),
        o.tipo,
        o.simbolo,
        o.cantidad,
        o.precio,
        (o.cantidad * o.precio).toFixed(2),
      ]),
    ];
    const url = URL.createObjectURL(
      new Blob([filas.map((f) => f.join(",")).join("\n")], { type: "text/csv" }),
    );
    const a = Object.assign(document.createElement("a"), {
      href: url,
      download: "historial_operaciones.csv",
    });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="cabecera">
        <h1>Historial de operaciones</h1>
        <button
          type="button"
          className="boton boton--secundario boton--chico"
          onClick={exportar}
          disabled={!ops.length}
        >
          Exportar CSV
        </button>
      </div>
      <label className="campo campo--corto">
        <span className="campo__etiqueta">Tipo de operación</span>
        <select
          value={tipo}
          onChange={(e) => {
            setTipo(e.target.value);
            setPagina(1);
          }}
        >
          <option value="TODAS">Todas</option>
          <option value="COMPRA">Compras</option>
          <option value="VENTA">Ventas</option>
        </select>
      </label>

      {visibles.length === 0 ? (
        <p className="vacio">No hay operaciones para mostrar.</p>
      ) : (
        <table className="tabla tabla--responsiva">
          <thead>
            <tr>
              <th scope="col">Fecha</th>
              <th scope="col">Tipo</th>
              <th scope="col">Criptomoneda</th>
              <th scope="col" className="num">
                Cantidad
              </th>
              <th scope="col" className="num">
                Precio unitario
              </th>
              <th scope="col" className="num">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((o) => (
              <tr key={o.id}>
                <td data-titulo="Fecha">{formatoFecha(o.fecha)}</td>
                <td data-titulo="Tipo" className={o.tipo === "COMPRA" ? "sube" : "baja"}>
                  <strong>{o.tipo}</strong>
                </td>
                <td data-titulo="Criptomoneda">
                  {nombre(o.simbolo)} ({o.simbolo})
                </td>
                <td data-titulo="Cantidad" className="num">
                  {formatoCantidad(o.cantidad)}
                </td>
                <td data-titulo="Precio unitario" className="num">
                  {formatoDinero(o.precio)}
                </td>
                <td data-titulo="Total" className="num">
                  {formatoDinero(o.cantidad * o.precio)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className="cabecera">
        <p className="nota">
          Mostrando {visibles.length} de {ops.length} operaciones
        </p>
        <Paginacion pagina={pagina} totalPaginas={paginas} onCambiar={setPagina} />
      </div>
      <Link to="/portafolio" className="boton boton--secundario">
        Volver al portafolio
      </Link>
    </>
  );
}
