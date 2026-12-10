import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alerta } from "../components/Alerta.jsx";
import { CampoFormulario } from "../components/CampoFormulario.jsx";
import { useApp } from "../hooks/useApp.js";
import { useFormulario } from "../hooks/useFormulario.js";
import { validarRegistro } from "../servicios/reglas.js";

const VACIO = { nombre: "", correo: "", contrasena: "", confirmar: "", acepta: false };

/** RF01 - Registro de usuario con validación por campo. */
export default function Registro() {
  const { registrar } = useApp();
  const navigate = useNavigate();
  const { valores, errores, enviando, cambiar, enviar } = useFormulario(VACIO, validarRegistro);
  const [errorGeneral, setErrorGeneral] = useState(null);

  const crearCuenta = async ({ nombre, correo, contrasena }) => {
    try {
      await registrar({ nombre, correo, contrasena });
      // Se envía el correo a la página de ingreso para que el usuario no lo escriba de nuevo.
      navigate("/login", { state: { registrado: true, correo: correo.trim().toLowerCase() } });
    } catch (error) {
      setErrorGeneral(error.message);
    }
  };

  return (
    <div className="acceso">
      <form className="tarjeta acceso__tarjeta" onSubmit={enviar(crearCuenta)} noValidate>
        <h1 className="acceso__titulo">Crea tu cuenta</h1>
        <p className="acceso__lema">Recibes $ 10.000 de saldo educativo para practicar</p>
        {errorGeneral && <Alerta tipo="error">{errorGeneral}</Alerta>}

        <CampoFormulario
          id="nombre"
          etiqueta="Nombre completo"
          autoComplete="name"
          value={valores.nombre}
          onChange={cambiar("nombre")}
          error={errores.nombre}
          maxLength={80}
        />
        <CampoFormulario
          id="correo"
          etiqueta="Correo electrónico"
          type="email"
          autoComplete="email"
          value={valores.correo}
          onChange={cambiar("correo")}
          error={errores.correo}
          maxLength={120}
        />
        <CampoFormulario
          id="contrasena"
          etiqueta="Contraseña"
          type="password"
          autoComplete="new-password"
          value={valores.contrasena}
          onChange={cambiar("contrasena")}
          error={errores.contrasena}
          ayuda="Entre 8 y 64 caracteres, con letras y números."
        />
        <CampoFormulario
          id="confirmar"
          etiqueta="Confirmar contraseña"
          type="password"
          autoComplete="new-password"
          value={valores.confirmar}
          onChange={cambiar("confirmar")}
          error={errores.confirmar}
        />

        <label className="casilla">
          <input
            type="checkbox"
            checked={valores.acepta}
            onChange={cambiar("acepta")}
            aria-invalid={Boolean(errores.acepta)}
          />
          Acepto los términos y la política de tratamiento de datos (Ley 1581 de 2012)
        </label>
        {errores.acepta && <span className="campo__error">{errores.acepta}</span>}

        <button type="submit" className="boton boton--primario boton--bloque" disabled={enviando}>
          {enviando ? "Creando cuenta..." : "Crear cuenta"}
        </button>
        <p className="acceso__alterno">
          ¿Ya tienes cuenta?{" "}
          <Link to="/login" className="enlace">
            <strong>Inicia sesión</strong>
          </Link>
        </p>
      </form>
    </div>
  );
}
