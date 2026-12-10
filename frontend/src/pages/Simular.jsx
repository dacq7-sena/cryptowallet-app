import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Alerta } from "../components/Alerta.jsx";
import { CampoFormulario } from "../components/CampoFormulario.jsx";
import { DialogoConfirmacion } from "../components/DialogoConfirmacion.jsx";
import { Icono } from "../components/Iconos.jsx";
import { useApp } from "../hooks/useApp.js";
import { CRIPTOMONEDAS } from "../data/datos.js";
import { leerCantidad, redondearUsd, validarOperacion } from "../servicios/reglas.js";
import { formatoCantidad, formatoDinero } from "../utils/formato.js";

/** RF05 - Simulación de compra o venta con total en vivo y confirmación. */
export default function Simular() {
  const { usuario, precios, registrarOperacion } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  // La moneda puede venir preseleccionada desde el mercado: /simular?cripto=ETH
  const simboloInicial = CRIPTOMONEDAS.some((c) => c.simbolo === params.get("cripto"))
    ? params.get("cripto")
    : "BTC";
  const [simbolo, setSimbolo] = useState(simboloInicial);
  const [tipo, setTipo] = useState("COMPRA");
  const [cantidadTexto, setCantidadTexto] = useState("0,01");
  const [confirmando, setConfirmando] = useState(false);
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);

  // Valores derivados: se recalculan en cada renderizado a partir del estado.
  const cripto = CRIPTOMONEDAS.find((c) => c.simbolo === simbolo);
  const precio = precios[simbolo];
  const cantidad = leerCantidad(cantidadTexto);
  const total = Number.isFinite(cantidad) ? redondearUsd(cantidad * precio) : 0;
  const tengo = usuario.posiciones[simbolo] || 0;
  const saldoDespues = tipo === "COMPRA" ? usuario.saldo - total : usuario.saldo + total;
  const problema = Number.isNaN(cantidad)
    ? "Escribe un número válido, por ejemplo 0,005."
    : validarOperacion({ tipo, cantidad, precio, saldo: usuario.saldo, tenencia: tengo });

  const continuar = (evento) => {
    evento.preventDefault();
    if (!problema) setConfirmando(true);
  };

  const confirmar = async () => {
    setGuardando(true);
    const err = await registrarOperacion({ tipo, simbolo, cantidad });
    setGuardando(false);
    setConfirmando(false);
    if (err) {
      setError(err);
      return;
    }
    navigate("/portafolio");
  };

  return (
    <div className="centro">
      <form className="tarjeta formulario" onSubmit={continuar} noValidate>
        <h1>Simular operación</h1>
        {error && <Alerta tipo="error">{error}</Alerta>}

        <label className="campo">
          <span className="campo__etiqueta">Criptomoneda</span>
          <select value={simbolo} onChange={(e) => setSimbolo(e.target.value)}>
            {CRIPTOMONEDAS.map((c) => (
              <option key={c.simbolo} value={c.simbolo}>
                {c.nombre} ({c.simbolo})
              </option>
            ))}
          </select>
        </label>

        <fieldset className="selector">
          <legend className="campo__etiqueta">Tipo de operación</legend>
          {["COMPRA", "VENTA"].map((t) => (
            <label key={t} className={`selector__opcion ${tipo === t ? "selector__opcion--activa" : ""}`}>
              <input type="radio" name="tipo" value={t} checked={tipo === t} onChange={() => setTipo(t)} />
              {t === "COMPRA" ? "Compra" : "Venta"}
            </label>
          ))}
        </fieldset>

        <div className="dos-columnas">
          <CampoFormulario
            id="cantidad"
            etiqueta={`Cantidad (${simbolo})`}
            inputMode="decimal"
            maxLength={20}
            value={cantidadTexto}
            onChange={(e) => setCantidadTexto(e.target.value)}
          />
          <CampoFormulario
            id="precio"
            etiqueta="Precio actual"
            value={formatoDinero(precio)}
            readOnly
            className="campo--solo-lectura"
          />
        </div>

        {/* aria-live anuncia los cambios del total a los lectores de pantalla */}
        <div id="resumen" className={`resumen ${problema ? "resumen--error" : ""}`} aria-live="polite">
          <span>
            Total estimado: <strong>{formatoDinero(total)}</strong>
          </span>
          <span>
            Saldo disponible: {formatoDinero(usuario.saldo)}
            {tipo === "VENTA" && (
              <>
                {" "}
                · Tienes {formatoCantidad(tengo)} {simbolo}
              </>
            )}
          </span>
          {problema && (
            <span className="resumen__problema">
              <Icono nombre="alerta" tam={16} /> {problema}
            </span>
          )}
        </div>

        <div className="dos-columnas">
          <button type="button" className="boton boton--secundario" onClick={() => navigate("/mercado")}>
            Cancelar
          </button>
          <button type="submit" className="boton boton--primario" disabled={Boolean(problema)}>
            Continuar
          </button>
        </div>
        <p className="nota centrado">La operación usa saldo educativo, no dinero real.</p>
      </form>

      <DialogoConfirmacion
        abierto={confirmando}
        titulo="Confirmar operación"
        onConfirmar={confirmar}
        onCancelar={() => setConfirmando(false)}
        ocupado={guardando}
      >
        <dl className="datos">
          <dt>Operación</dt>
          <dd className={tipo === "COMPRA" ? "sube" : "baja"}>{tipo}</dd>
          <dt>Criptomoneda</dt>
          <dd>
            {cripto.nombre} ({simbolo})
          </dd>
          <dt>Cantidad</dt>
          <dd>
            {formatoCantidad(cantidad || 0)} {simbolo}
          </dd>
          <dt>Precio unitario</dt>
          <dd>{formatoDinero(precio)}</dd>
          <dt>Total</dt>
          <dd>{formatoDinero(total)}</dd>
          <dt>Saldo después</dt>
          <dd>{formatoDinero(saldoDespues)}</dd>
        </dl>
        <p className="nota centrado">Puedes revisar todas tus operaciones en Historial.</p>
      </DialogoConfirmacion>
    </div>
  );
}
