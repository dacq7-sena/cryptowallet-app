import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Alerta } from "../components/Alerta.jsx";
import { CampoFormulario } from "../components/CampoFormulario.jsx";
import { useApp } from "../hooks/useApp.js";
import { useFormulario } from "../hooks/useFormulario.js";

/** Validación mínima antes de consultar: que los dos campos tengan contenido. */
function validarIngreso({ correo, contrasena }) {
  const errores = {};
  if (!correo.trim()) errores.correo = "Escribe tu correo.";
  if (!contrasena) errores.contrasena = "Escribe tu contraseña.";
  return errores;
}

/** RF02 - Inicio de sesión. */
export default function Login() {
  const { iniciarSesion } = useApp();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [error, setError] = useState(null);
  const { valores, errores, enviando, cambiar, enviar } = useFormulario(
    { correo: state?.correo || "laura.gomez@correo.com", contrasena: "" },
    validarIngreso,
  );

  const ingresar = async ({ correo, contrasena }) => {
    try {
      await iniciarSesion(correo, contrasena);
      // Si venía de una página protegida, vuelve a ella; si no, al mercado.
      navigate(state?.desde || "/mercado", { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="acceso">
      <form className="tarjeta acceso__tarjeta" onSubmit={enviar(ingresar)} noValidate>
        <h1 className="acceso__titulo">CryptoWallet Educativa</h1>
        <p className="acceso__lema">Aprende a invertir en criptomonedas sin arriesgar dinero real</p>
        {state?.registrado && <Alerta tipo="exito">Cuenta creada. Ya puedes iniciar sesión.</Alerta>}
        {state?.desde && !error && <Alerta tipo="info">Inicia sesión para continuar.</Alerta>}
        {error && <Alerta tipo="error">{error}</Alerta>}

        <CampoFormulario
          id="correo"
          etiqueta="Correo electrónico"
          type="email"
          autoComplete="email"
          value={valores.correo}
          onChange={cambiar("correo")}
          error={errores.correo}
        />
        <CampoFormulario
          id="contrasena"
          etiqueta="Contraseña"
          type="password"
          autoComplete="current-password"
          placeholder="Escribe tu contraseña"
          value={valores.contrasena}
          onChange={cambiar("contrasena")}
          error={errores.contrasena}
        />

        <button type="submit" className="boton boton--primario boton--bloque" disabled={enviando}>
          {enviando ? "Ingresando..." : "Ingresar"}
        </button>
        <p className="acceso__alterno">
          ¿No tienes cuenta?{" "}
          <Link to="/registro" className="enlace">
            <strong>Regístrate</strong>
          </Link>
        </p>
        <p className="nota">Cuenta de demostración: laura.gomez@correo.com / Demo2026</p>
        <p className="nota">Simulación educativa: los saldos y las operaciones son ficticios.</p>
      </form>
    </div>
  );
}
